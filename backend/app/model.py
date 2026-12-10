import json
import joblib
import os
import logging
import numpy as np
from .schemas import WineFeatures

# Resolve model artifacts relative to the backend package.
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "wine_quality_model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "models", "scaler.pkl")
FEATURE_NAMES_PATH = os.path.join(BASE_DIR, "models", "feature_names.pkl")
GOOD_CLASSIFIER_PATH = os.path.join(BASE_DIR, "models", "good_wine_classifier.pkl")
REFERENCE_PATH = os.path.join(BASE_DIR, "models", "reference.json")
logger = logging.getLogger(__name__)


class ModelUnavailableError(RuntimeError):
    pass


class WineModel:
    def __init__(self):
        self.model = None
        self.scaler = None
        self.feature_names = None
        self.good_classifier = None
        self.good_threshold = None
        self.importance_cache = {}
        self.reference = None
        self.load_model()

    def load_model(self):
        self.model = self.scaler = self.feature_names = None
        self.good_classifier = self.good_threshold = None
        self.importance_cache = {}
        try:
            model = joblib.load(MODEL_PATH)
            scaler = joblib.load(SCALER_PATH)
            names = joblib.load(FEATURE_NAMES_PATH)
            good = joblib.load(GOOD_CLASSIFIER_PATH)
            expected = {field.alias or name for name, field in WineFeatures.model_fields.items()}
            if not isinstance(names, list) or len(names) != len(expected) or set(names) != expected:
                raise ValueError("Feature names do not match the API schema")
            if model.n_features_in_ != len(names) or scaler.n_features_in_ != len(names):
                raise ValueError("Model and scaler feature counts do not match")
            if hasattr(scaler, 'feature_names_in_') and list(scaler.feature_names_in_) != names:
                raise ValueError("Scaler feature order does not match")
            if good["feature_names"] != names or not 0 < good["threshold"] < 1:
                raise ValueError("Good-wine classifier does not match the model features")
            importances = model.feature_importances_
            if len(importances) != len(names):
                raise ValueError("Feature importance count does not match")
            cache = {name: float(value) for name, value in zip(names, importances)}
            # Publish artifacts together only after their shared schema is validated.
            self.model, self.scaler, self.feature_names = model, scaler, names
            self.good_classifier, self.good_threshold = good["model"], good["threshold"]
            self.importance_cache = cache
        except Exception:
            logger.exception("Unable to load compatible wine model artifacts")
        self.reference = self.load_reference()

    def load_reference(self):
        """Optional figures used to explain a prediction. Predictions work without them."""
        try:
            with open(REFERENCE_PATH, encoding="utf-8") as handle:
                reference = json.load(handle)
            readings = [name for name in (self.feature_names or []) if name != "type"]
            if reference.get("feature_names") != readings:
                raise ValueError("Reference readings do not match the model features")
            return reference
        except Exception:
            logger.warning("Prediction explanations are unavailable", exc_info=True)
            return None

    def require_ready(self):
        if self.model is None or self.scaler is None or self.feature_names is None:
            raise ModelUnavailableError("Prediction model is unavailable. Please try again later.")

    def good_probability(self, input_data: WineFeatures):
        """Estimated chance that tasters would rate this wine 7 or higher."""
        self.require_ready()
        data_dict = input_data.model_dump(by_alias=True)
        values = [[data_dict[name] for name in self.feature_names]]
        return float(self.good_classifier.predict_proba(values)[0][1])

    def predict(self, input_data: WineFeatures):
        self.require_ready()

        # Convert input to dictionary with proper aliases
        data_dict = input_data.model_dump(by_alias=True)

        # Maintain consistent feature order without Pandas overhead
        ordered_data = [data_dict[name] for name in self.feature_names]

        # Reshape for scikit-learn (1 sample, N features)
        input_array = [ordered_data]

        # Scale and Predict
        scaled_data = self.scaler.transform(input_array)
        prediction = self.model.predict(scaled_data)

        return float(prediction[0])

    def explain(self, input_data: WineFeatures):
        """Explain one prediction without changing it.

        Returns the range where most trees in the forest place the score, how closely they
        agree, and for each reading how much it moved the score compared with a typical wine
        of the same type. Returns None when the explanation cannot be built.
        """
        self.require_ready()
        estimators = getattr(self.model, "estimators_", None)
        if self.reference is None or not isinstance(estimators, list) or not estimators:
            return None

        data_dict = input_data.model_dump(by_alias=True)
        wine_type = str(data_dict["type"])
        typical = self.reference["typical"][wine_type]
        good_range = self.reference["good_range"][wine_type]
        readings = self.reference["feature_names"]

        # Row 0 is the wine as entered; each further row swaps one reading for the typical value
        base = [data_dict[name] for name in self.feature_names]
        rows = [base]
        for reading in readings:
            row = list(base)
            row[self.feature_names.index(reading)] = typical[reading]
            rows.append(row)
        scaled = self.scaler.transform(rows)
        predictions = self.model.predict(scaled)

        tree_scores = np.array([tree.predict(scaled[:1])[0] for tree in estimators])
        spread = float(tree_scores.std())
        low_limit, high_limit = self.reference["agreement_thresholds"]
        agreement = "high" if spread <= low_limit else "medium" if spread <= high_limit else "low"
        score_low, score_high = np.clip(np.percentile(tree_scores, [10, 90]), 0, 10)

        drivers = [
            {
                "feature": reading,
                "value": float(data_dict[reading]),
                "typical": float(typical[reading]),
                "effect": float(predictions[0] - predictions[i + 1]),
                "good_low": float(good_range[reading][0]),
                "good_high": float(good_range[reading][1]),
            }
            for i, reading in enumerate(readings)
        ]
        return {
            "score_low": float(score_low),
            "score_high": float(score_high),
            "agreement": agreement,
            "drivers": drivers,
        }

    def get_feature_importance(self):
        self.require_ready()
        return self.importance_cache
