# Disease Awareness Dashboard

A full-stack interactive dashboard for disease awareness powered by chatbot interaction and comprehensive data analytics.

## Features

- **Dashboard**: Visual analytics with multiple chart types (bar charts, pie charts, radar charts, heatmaps)
- **Chatbot**: AI-powered medical Q&A with real-time conversation analytics
- **Symptom Checker**: Predict diseases based on selected symptoms with visual radar charts
- **Data Explorer**: Browse and export chatbot and training datasets

## Tech Stack

### Backend
- FastAPI (Python)
- Pandas for data processing
- scikit-learn for ML (TF-IDF vectorizer)

### Frontend
- React + TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Recharts for data visualizations
- Lucide icons

## Project Structure

```
disease-dashboard/
├── backend/
│   ├── data/                    # CSV datasets
│   │   ├── train_data_chatbot.csv
│   │   ├── validation_data_chatbot.csv
│   │   └── training.csv
│   ├── routes/
│   │   ├── analytics.py         # Dashboard analytics endpoints
│   │   ├── chatbot.py          # Chatbot Q&A endpoint
│   │   └── symptoms.py         # Symptom prediction endpoint
│   ├── main.py                 # FastAPI entry point
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   │   ├── Dashboard.tsx
    │   │   ├── Chatbot.tsx
    │   │   ├── SymptomChecker.tsx
    │   │   └── DataExplorer.tsx
    │   ├── lib/
    │   │   ├── api.ts          # API client
    │   │   └── utils.ts        # Utility functions
    │   └── App.tsx
    ├── package.json
    └── vite.config.ts
```

## Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+

### Backend Setup

```bash
cd backend
pip install fastapi uvicorn pandas scikit-learn python-multipart
uvicorn main:app --reload --port 8000
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

### API Endpoints

- `GET /api/analytics/overview` - Dashboard statistics
- `GET /api/analytics/disease-distribution` - Disease frequency data
- `GET /api/analytics/symptom-heatmap` - Symptom-disease co-occurrence
- `GET /api/analytics/top-tags` - Top disease/symptom tags
- `GET /api/analytics/qa-relevance` - Q&A relevance distribution
- `GET /api/analytics/symptom-disease-radar` - Radar chart data
- `POST /api/chatbot/ask` - Ask the chatbot a question
- `POST /api/symptoms/predict` - Predict diseases from symptoms
- `GET /api/symptoms/list` - Get all symptoms with categories
- `GET /api/symptoms/diseases` - Get all diseases

## Datasets

The application uses three CSV files:

1. **train_data_chatbot.csv** - 47,603 medical Q&A pairs with tags and relevance labels
2. **validation_data_chatbot.csv** - 11,901 validation Q&A pairs
3. **training.csv** - 4,924 rows with 134 binary symptom columns + prognosis + medicine

## Development

### Backend Development
The backend uses FastAPI with automatic API documentation available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Frontend Development
The frontend uses Vite with hot module replacement (HMR) for fast development.

## License
MIT
