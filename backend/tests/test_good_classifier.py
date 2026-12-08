import json
import unittest
import numpy as np
from backend.app.main import model
from ml_pipeline.evaluate_model import load_dataset, split_groups
from ml_pipeline.train_good_classifier import REPORT_PATH, choose_threshold, label_metrics


class GoodClassifierTests(unittest.TestCase):
    def test_threshold_keeps_precision_and_finds_most_good_wines(self):
        actual = np.array([0, 0, 1, 0, 1, 1])
        probability = np.array([0.1, 0.2, 0.3, 0.4, 0.6, 0.8])
        self.assertAlmostEqual(choose_threshold(actual, probability, 0.7), 0.3)
        self.assertAlmostEqual(choose_threshold(actual, probability, 1.0), 0.6)
        with self.assertRaises(ValueError):
            choose_threshold(np.zeros(6), probability, 0.6)

    def test_saved_classifier_matches_published_report(self):
        report = json.loads(REPORT_PATH.read_text())
        data = load_dataset()
        features = data.drop(columns='quality')
        _, test, _ = split_groups(features)
        probability = model.good_classifier.predict_proba(features.iloc[test].to_numpy(dtype=float))[:, 1]
        self.assertEqual(model.good_threshold, report['threshold'])
        self.assertEqual(label_metrics(data['quality'].iloc[test] >= 7, probability >= model.good_threshold), report['test'])
