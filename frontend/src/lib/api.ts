import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Analytics API
export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview'),
  getDiseaseDistribution: () => api.get('/analytics/disease-distribution'),
  getSymptomHeatmap: () => api.get('/analytics/symptom-heatmap'),
  getTopTags: () => api.get('/analytics/top-tags'),
  getQARelevance: () => api.get('/analytics/qa-relevance'),
  getSymptomDiseaseRadar: () => api.get('/analytics/symptom-disease-radar'),
};

// Chatbot API
export const chatbotApi = {
  ask: (question: string) => api.post('/chatbot/ask', { question }),
  getSampleQuestions: () => api.get('/chatbot/sample-questions'),
};

// Symptoms API
export const symptomsApi = {
  predict: (symptoms: string[]) => api.post('/symptoms/predict', { symptoms }),
  getAllSymptoms: () => api.get('/symptoms/list'),
  getAllDiseases: () => api.get('/symptoms/diseases'),
};

export default api;
