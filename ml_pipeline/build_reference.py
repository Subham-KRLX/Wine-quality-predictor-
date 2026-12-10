"""Build backend/models/reference.json, the figures the API uses to explain a prediction.

For each wine type it stores the typical (median) reading, the middle half of readings
among wines rated 7 or higher, and the tree-agreement thresholds of the hosted model.
It reads the bundled model but never changes it.

Run from the repository root: python -m ml_pipeline.build_reference
"""
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from ml_pipeline.evaluate_model import load_dataset

ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / 'backend/models'
GOOD_RATING = 7


def build():
    data = load_dataset()
    names = joblib.load(MODEL_DIR / 'feature_names.pkl')
    model = joblib.load(MODEL_DIR / 'wine_quality_model.pkl')
    scaler = joblib.load(MODEL_DIR / 'scaler.pkl')
    readings = [name for name in names if name != 'type']

    typical, good_range = {}, {}
    for wine_type in (0, 1):
        wines = data[data['type'] == wine_type]
        good = wines[wines['quality'] >= GOOD_RATING]
        typical[str(wine_type)] = {name: round(float(wines[name].median()), 5) for name in readings}
        good_range[str(wine_type)] = {
            name: [round(float(good[name].quantile(0.25)), 5), round(float(good[name].quantile(0.75)), 5)]
            for name in readings
        }

    # How much the trees disagree on each wine; split into thirds for high/medium/low agreement
    scaled = scaler.transform(pd.DataFrame(data[names].to_numpy(), columns=names))
    spread = np.stack([tree.predict(scaled) for tree in model.estimators_]).std(axis=0)
    thresholds = [round(float(value), 4) for value in np.percentile(spread, [33.3, 66.7])]

    reference = {
        'schema_version': 1,
        'feature_names': readings,
        'good_rating': GOOD_RATING,
        'typical': typical,
        'good_range': good_range,
        'agreement_thresholds': thresholds,
    }
    (MODEL_DIR / 'reference.json').write_text(json.dumps(reference, indent=2) + '\n')
    print(f"Wrote {MODEL_DIR / 'reference.json'}")


if __name__ == '__main__':
    build()
