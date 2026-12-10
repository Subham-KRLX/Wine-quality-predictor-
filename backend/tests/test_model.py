import unittest
from unittest.mock import patch, Mock
from fastapi.testclient import TestClient
from backend.app.model import WineModel, ModelUnavailableError
from backend.app.schemas import WineFeatures
from backend.app.main import app


class ModelTests(unittest.TestCase):
    def artifacts(self):
        names = list(WineFeatures.model_config['json_schema_extra']['example'])
        model = Mock(n_features_in_=len(names), feature_importances_=[1 / len(names)] * len(names))
        scaler = Mock(n_features_in_=len(names), feature_names_in_=names)
        good = {'model': Mock(), 'threshold': 0.4, 'feature_names': list(names)}
        good['model'].predict_proba.return_value = [[0.5, 0.5]]
        return model, scaler, names, good

    def test_valid_artifacts_preserve_feature_order(self):
        model, scaler, names, good = self.artifacts()
        model.predict.return_value = [5.5]
        with patch('backend.app.model.joblib.load', side_effect=[model, scaler, names, good]):
            service = WineModel()
        data = WineFeatures(**WineFeatures.model_config['json_schema_extra']['example'])
        self.assertEqual(service.predict(data), 5.5)
        scaler.transform.assert_called_once_with([[data.model_dump(by_alias=True)[name] for name in names]])
        self.assertEqual(len(service.get_feature_importance()), 12)

    def test_missing_corrupt_and_inconsistent_artifacts(self):
        model, scaler, names, good = self.artifacts()
        for artifacts in ([FileNotFoundError()], [ValueError('corrupt')],
                          [model, scaler, names[:-1], good], [model, scaler, names[::-1], good],
                          [model, scaler, names, FileNotFoundError()],
                          [model, scaler, names, {**good, 'feature_names': names[::-1]}]):
            with self.subTest(artifacts=artifacts):
                with patch('backend.app.model.joblib.load', side_effect=artifacts), self.assertLogs('backend.app.model', level='ERROR'):
                    service = WineModel()
                with self.assertRaises(ModelUnavailableError):
                    service.get_feature_importance()

    def test_label_uses_good_probability(self):
        payload = WineFeatures.model_config['json_schema_extra']['example']
        for score, chance, label in ((6.2, 0.4, 'Good'), (7.1, 0.39, 'Medium'), (4.9, 0.1, 'Poor')):
            model, scaler, names, good = self.artifacts()
            model.predict.return_value = [score]
            good['model'].predict_proba.return_value = [[1 - chance, chance]]
            with patch('backend.app.model.joblib.load', side_effect=[model, scaler, names, good]):
                service = WineModel()
            with self.subTest(label=label), patch('backend.app.main.model', service), TestClient(app) as client:
                result = client.post('/predict', json=payload).json()
                self.assertEqual(result['quality_label'], label)
                self.assertEqual(result['good_probability'], chance)

    def test_explanation_is_optional(self):
        model, scaler, names, good = self.artifacts()
        model.predict.return_value = [5.5]
        with patch('backend.app.model.joblib.load', side_effect=[model, scaler, names, good]):
            service = WineModel()
        data = WineFeatures(**WineFeatures.model_config['json_schema_extra']['example'])
        # A model without individual trees cannot be explained, but still predicts
        self.assertIsNone(service.explain(data))
        with patch('backend.app.main.model', service), TestClient(app) as client:
            result = client.post('/predict', json=WineFeatures.model_config['json_schema_extra']['example']).json()
        self.assertEqual(result['quality_score'], 5.5)
        self.assertIsNone(result['drivers'])

    def test_unavailable_model_returns_503(self):
        with patch('backend.app.model.joblib.load', side_effect=FileNotFoundError()), self.assertLogs('backend.app.model', level='ERROR'):
            service = WineModel()
        with patch('backend.app.main.model', service), TestClient(app) as client:
            self.assertEqual(client.get('/feature-importance').status_code, 503)
            response = client.post('/predict', json=WineFeatures.model_config['json_schema_extra']['example'])
            self.assertEqual(response.status_code, 503)

    def test_invalid_api_payload_returns_422(self):
        with TestClient(app) as client:
            payload = {**WineFeatures.model_config['json_schema_extra']['example'], 'pH': 20}
            self.assertEqual(client.post('/predict', json=payload).status_code, 422)
