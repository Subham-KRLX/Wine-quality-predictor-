"""Train the classifier that decides whether a wine is likely rated 7 or higher.

The score regressor predicts close to the average rating, so it rarely reaches 7.
This model answers the narrower "is it good?" question directly.
"""
import json

import joblib
import numpy as np
import sklearn
from sklearn.ensemble import ExtraTreesClassifier
from sklearn.metrics import average_precision_score
from sklearn.model_selection import GroupKFold, cross_val_predict

from ml_pipeline.evaluate_model import ROOT, load_dataset, split_groups

GOOD_RATING = 7
MIN_PRECISION = 0.60
MODEL_PATH = ROOT / 'backend/models/good_wine_classifier.pkl'
REPORT_PATH = ROOT / 'frontend/src/data/good-wine-report.json'


def label_metrics(actual, flagged):
    actual, flagged = np.asarray(actual, dtype=bool), np.asarray(flagged, dtype=bool)
    hits = int((actual & flagged).sum())
    return {
        'good_wines': int(actual.sum()), 'labelled_good': int(flagged.sum()), 'correct': hits,
        'precision': hits / int(flagged.sum()) if flagged.any() else 0.0,
        'recall': hits / int(actual.sum()) if actual.any() else 0.0,
    }


def choose_threshold(actual, probability, min_precision=MIN_PRECISION):
    """Find the most good wines while keeping at least min_precision."""
    options = []
    for threshold in np.arange(5, 96) / 100:
        result = label_metrics(actual, probability >= threshold)
        if result['precision'] >= min_precision:
            options.append((result['recall'], float(threshold)))
    if not options:
        raise ValueError(f'No threshold reaches precision {min_precision}')
    return max(options)[1]


def train():
    data = load_dataset()
    features = data.drop(columns='quality')
    train_rows, test_rows, groups = split_groups(features)
    values, good = features.to_numpy(dtype=float), (data['quality'] >= GOOD_RATING).to_numpy()
    model = ExtraTreesClassifier(n_estimators=200, random_state=42)

    # The threshold comes from training folds only; the test rows are used once, below.
    fold_probability = cross_val_predict(
        model, values[train_rows], good[train_rows], groups=groups[train_rows],
        cv=GroupKFold(5), method='predict_proba')[:, 1]
    threshold = choose_threshold(good[train_rows], fold_probability)

    # Keep the model fitted on training rows so the report describes the saved file.
    model.fit(values[train_rows], good[train_rows])
    test_probability = model.predict_proba(values[test_rows])[:, 1]
    report = {
        'good_rating': GOOD_RATING, 'min_precision': MIN_PRECISION, 'threshold': threshold,
        'sklearn_version': sklearn.__version__,
        'cross_validation': label_metrics(good[train_rows], fold_probability >= threshold),
        'test': label_metrics(good[test_rows], test_probability >= threshold),
        'test_average_precision': float(average_precision_score(good[test_rows], test_probability)),
    }
    return {'model': model, 'threshold': threshold, 'feature_names': features.columns.tolist()}, report


def main():
    bundle, report = train()
    joblib.dump(bundle, MODEL_PATH, compress=3)
    REPORT_PATH.write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
