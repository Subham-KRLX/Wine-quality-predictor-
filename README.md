# 🍷 VinoPredict: AI-Powered Wine Quality Analysis

[![Live Demo](https://img.shields.io/badge/Demo-Live-green?style=for-the-badge)](https://wine-quality-predictor-pi.vercel.app)
[![API Docs](https://img.shields.io/badge/API-FastAPI-blue?style=for-the-badge)](https://wine-quality-backend.onrender.com/docs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

A full-stack machine learning application designed to predict wine quality using physicochemical analysis. VinoPredict uses a trained Random Forest model to provide instant quality assessments through a React interface and FastAPI backend.

## Quick Links

- [Open the live application](https://wine-quality-predictor-pi.vercel.app)
- [Read the model benchmark](https://wine-quality-predictor-pi.vercel.app/evaluation)
- [Reproduce the evaluation and understand its limits](docs/model-evaluation.md)
- [Explore the API documentation](https://wine-quality-backend.onrender.com/docs)

## How It Works

1. The user enters 11 physicochemical measurements and selects the wine type.
2. The React frontend sends the sample to the FastAPI prediction endpoint.
3. The backend scales the inputs and returns a quality score, label, and feature importance values.

---

## 📸 Application Preview

The screenshots below show the main landing, prediction, glossary, and science explanation views.
<p align="center">
  <img src="docs/screenshots/landing_page.png" alt="Landing Page" width="400">
  <img src="docs/screenshots/prediction.png" alt="Prediction Interface" width="400">
</p>
<p align="center">
  <img src="docs/screenshots/glossary.png" alt="Chemical Glossary" width="400">
  <img src="docs/screenshots/science.png" alt="Behind the Science" width="400">
</p>

---

## ✨ Features

- **🎯 Precision ML Prediction**: Instantly analyze wine quality based on 11 physicochemical properties.
- **📚 Chemical Glossary**: Interactive guide to understanding the impact of pH, acidity, and alcohol levels.
- **🔬 Science-Driven**: Powered by a Random Forest Regressor trained on the UCI Wine Quality dataset. Scores are estimates learned from chemical measurements and human sensory ratings.
- **📱 Responsive Design**: Seamless experience across desktop and mobile devices.
- **⚡ Fast Inference**: High-performance backend providing results in milliseconds.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React](https://react.dev/) + [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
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
├── ml_pipeline/        # Model training scripts
├── docs/               # Documentation & Screenshots
└── docker-compose.yml  # Container orchestration
```

---

## 🚀 Local Development Setup

### Prerequisites

- Python 3.10+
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

The response includes the predicted `quality_score`, its `quality_label`, the `good_probability` (estimated chance of a 7+ rating), and the model's `feature_importance` values.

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
