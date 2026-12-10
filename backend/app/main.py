from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .schemas import WineFeatures, PredictionResponse
from .model import WineModel, ModelUnavailableError
import logging

logger = logging.getLogger(__name__)

app = FastAPI(title="Wine Quality Predictor API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize model
model = WineModel()


@app.get("/")
def read_root():
    return {"message": "Welcome to Wine Quality Predictor API"}


@app.post("/predict", response_model=PredictionResponse)
def predict_quality(features: WineFeatures):
    try:
        score = model.predict(features)
        good_probability = model.good_probability(features)

        # The score rarely reaches 7, so the classifier decides "Good".
        if good_probability >= model.good_threshold:
            label = "Good"
        elif score >= 5:
            label = "Medium"
        else:
            label = "Poor"

        # Extra context for the result page; the prediction stands on its own without it
        try:
            explanation = model.explain(features) or {}
        except Exception:
            logger.warning("Could not explain prediction", exc_info=True)
            explanation = {}

        return PredictionResponse(
            quality_score=score,
            quality_label=label,
            good_probability=good_probability,
            feature_importance=model.get_feature_importance(),
            **explanation,
        )
    except ModelUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception:
        logger.exception("Wine prediction failed")
        raise HTTPException(status_code=500, detail="Prediction failed. Please try again later.")


@app.get("/feature-importance")
def get_feature_importance():
    try:
        return model.get_feature_importance()
    except ModelUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
