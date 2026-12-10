# 🍷 VinoPredict: AI-Powered Wine Quality Analysis

[![Live Demo](https://img.shields.io/badge/Demo-Live-green?style=for-the-badge)](https://wine-quality-predictor-pi.vercel.app)
[![API Docs](https://img.shields.io/badge/API-FastAPI-blue?style=for-the-badge)](https://wine-quality-backend.onrender.com/docs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

A full-stack machine learning application that predicts wine quality from physicochemical analysis. VinoPredict estimates a quality score with a Random Forest, uses a separate Extra Trees classifier to spot good wines (rated 7 or higher), and explains every result: a likely range, how closely the model agrees with itself, and which readings moved the score. It is served through a React interface with a scroll-driven 3D story and a FastAPI backend.

## Quick Links

- [Open the live application](https://wine-quality-predictor-pi.vercel.app)
- [Read the model benchmark](https://wine-quality-predictor-pi.vercel.app/evaluation)
- [Reproduce the evaluation and understand its limits](docs/model-evaluation.md)
- [Explore the API documentation](https://wine-quality-backend.onrender.com/docs)

## Key Result

The score model predicts close to the average rating, so it almost never called a wine good. A dedicated classifier fixes that. Both rows use the same 264 good wines, held out of training:

| Method | Good wines found (recall) | Good labels that are correct (precision) |
| --- | --- | --- |
| Random Forest score of 7 or higher | 6 of 264 (2%) | 6 of 8 (75%) |
| Extra Trees classifier | **154 of 264 (58%)** | 154 of 251 (61%) |

The trade-off is more false alarms: about 4 in 10 Good labels are wrong. The dataset has 1,177 repeated measurement rows, so identical wines are kept on one side of the split to avoid leakage.

## How It Works

1. The user enters 11 physicochemical measurements and selects the wine type.
2. The React frontend sends the sample to the FastAPI prediction endpoint.
3. A Random Forest estimates the quality score, and an Extra Trees classifier estimates the chance of a 7+ rating.
4. The API explains the score without changing it:
   - **Likely range**: the 10th to 90th percentile of the forest's 100 tree scores.
   - **Model agreement**: high, medium or low, from how much the trees disagree. On the dataset, the average error is about 0.26 points where agreement is high and 0.56 where it is low.
   - **Score drivers**: each reading is swapped for the typical value of its wine type, and the change in score shows how much that reading moved the estimate.
   - **Comparison**: each reading is set against the middle half of wines rated 7 or higher.
5. The results page shows the score, the label, the chance of a 7+ rating and a plain-language summary of what shaped the score.

---

## 📸 Application Preview

The home page tells the story in 3D: as you scroll, the bottle turns, its label fills with the readings, and it pours into a glass.
<p align="center">
  <img src="docs/screenshots/landing_page.jpg" alt="Home page with the headline Taste, measured. and a 3D wine bottle" width="400">
  <img src="docs/screenshots/science.jpg" alt="Scroll story: the bottle pours wine into a glass" width="400">
</p>

Each prediction shows the score, the label and the chance of a 7+ rating, then explains what shaped it.
<p align="center">
  <img src="docs/screenshots/prediction.jpg" alt="Prediction result: 6.78 out of 10, Good, with a 68% chance of a 7+ rating" width="400">
  <img src="docs/screenshots/drivers.jpg" alt="What shaped this score: likely range, model agreement and the effect of each reading" width="400">
</p>
<p align="center">
  <img src="docs/screenshots/glossary.jpg" alt="Chemical glossary" width="400">
</p>

---

## ✨ Features

- **🎯 Quality Score**: Estimate wine quality from 11 physicochemical properties and the wine type.
- **🏅 Good-Wine Detection**: See the estimated chance that tasters would rate a wine 7 or higher.
- **🧭 Explained Results**: A likely score range, the model's agreement, a plain-language summary and the effect of each reading, compared with highly rated wines.
- **🍾 3D Scroll Story**: A real-time 3D bottle and glass, built with Three.js, that walks through how the prediction works.
- **📚 Chemical Glossary**: Interactive guide to understanding the impact of pH, acidity, and alcohol levels.
- **🔬 Science-Driven**: Powered by scikit-learn models trained on the UCI Wine Quality dataset. Scores are estimates learned from chemical measurements and human sensory ratings.
- **📱 Responsive Design**: Seamless experience across desktop and mobile devices.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React](https://react.dev/) + [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **3D**: [Three.js](https://threejs.org/) with [React Three Fiber](https://r3f.docs.pmnd.rs/)
- **Animation**: [Framer Motion](https://motion.dev/)
- **State Management**: React Hooks
- **Deployment**: Vercel

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
- **ML Engine**: scikit-learn
- **Inference**: Random Forest regression for the score, Extra Trees classification for the Good label
- **Deployment**: Render

### Machine Learning
- **Dataset**: UCI Wine Quality (Red & White variants)
- **Preprocessing**: Pandas, NumPy
- **Model Storage**: Joblib
- **Artifacts**: Saved under `backend/models/`

---

## 📂 Project Structure

```text
Wine-quality-predictor-
├── backend/            # FastAPI Application
│   ├── app/            # Main server logic
│   └── models/         # Serialized ML models
├── frontend/           # Vite + React UI
│   ├── src/            # Components & Styles
│   └── public/         # Static assets
├── ml_pipeline/        # Model training, evaluation and reference scripts
├── docs/               # Documentation & Screenshots
└── docker-compose.yml  # Container orchestration
```

---

## 🚀 Local Development Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- npm
- Docker (optional, for containerized local runs)

Clone the repository and enter the project directory:

```bash
git clone https://github.com/Subham-KRLX/Wine-quality-predictor-.git
cd Wine-quality-predictor-
```

### 1. Backend Setup

Run these commands from the project root:

```bash
# Create a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Train the model (required for the first run)
python ml_pipeline/train_model.py
python -m ml_pipeline.train_good_classifier

# Rebuild the figures used to explain predictions (after retraining)
python -m ml_pipeline.build_reference

# Start the server
uvicorn backend.app.main:app --reload
```
The API will be available at `http://localhost:8000`.

### 2. Frontend Setup

Open a second terminal for the frontend:

```bash
cd frontend

# Install dependencies
npm install

# Create the local frontend configuration
cp .env.example .env

# Start development server
npm run dev
```
The application will be available at `http://localhost:5173`.

For a deployed frontend, set `VITE_API_URL` to the public URL of the FastAPI service before building the application.

### 3. Docker (Optional)

```bash
docker-compose up --build
```

The Docker frontend runs on `http://localhost:3000`.

### Common Setup Checks

- Confirm the backend is running before submitting a prediction.
- Retrain the model if the serialized model file is not available locally.
- Verify `VITE_API_URL` points to the active backend address.

---

## 🔌 API Reference

The primary prediction endpoint is:

```text
POST /predict
```

The response includes:

| Field | Meaning |
| --- | --- |
| `quality_score` | Predicted quality from 0 to 10 |
| `quality_label` | Good, Medium or Poor |
| `good_probability` | Estimated chance of a 7+ rating |
| `feature_importance` | The model's overall importance for each feature |
| `score_low`, `score_high` | Likely range: 10th and 90th percentile of the forest's tree scores |
| `agreement` | `high`, `medium` or `low`, from the spread of the tree scores |
| `drivers` | For each reading: its value, the typical value for the wine type, its `effect` on the score, and the middle half (`good_low` to `good_high`) of wines rated 7 or higher |

The explanation fields are optional. They are left out if `backend/models/reference.json` is missing, and the prediction itself is never changed by them.

Use the interactive FastAPI docs at `http://localhost:8000/docs` to test sample wine inputs during local development.

OpenAPI metadata is generated automatically by FastAPI.

### Example Prediction Request

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "fixed acidity": 7.4,
    "volatile acidity": 0.7,
    "citric acid": 0.0,
    "residual sugar": 1.9,
    "chlorides": 0.076,
    "free sulfur dioxide": 11.0,
    "total sulfur dioxide": 34.0,
    "density": 0.9978,
    "pH": 3.51,
    "sulphates": 0.56,
    "alcohol": 9.4,
    "type": 0
  }'
```

### Available Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Check that the API is available |
| `POST` | `/predict` | Generate a wine quality prediction |
| `GET` | `/feature-importance` | View model feature importance values |

### Prediction Inputs

The model expects physicochemical measurements for a wine sample:

```text
fixed acidity, volatile acidity, citric acid, residual sugar, chlorides,
free sulfur dioxide, total sulfur dioxide, density, pH, sulphates, alcohol, type
```

Use `type` as `0` for red wine and `1` for white wine.

### Quality Labels

- **Good**: the classifier's estimated chance of a 7+ rating is at least 39%
- **Medium**: not Good, with a predicted score of 5 or higher
- **Poor**: not Good, with a predicted score below 5

On 264 held-out good wines, the classifier finds 154 (58% recall), and 61% of its
Good labels are correct. See [model evaluation](docs/model-evaluation.md).

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- UCI Machine Learning Repository for the [Wine Quality Dataset](https://archive.ics.uci.edu/ml/datasets/wine+quality).
- FastAPI, React, and scikit-learn communities for excellent tooling and documentation.
- All contributors and open-source packages that made this project possible.
