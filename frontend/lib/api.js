import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

// Attaches JWT from localStorage to every request, if present
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

/** RAG AI Assistant — FastAPI on port 8000 */
export const ragApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_RAG_URL || 'http://localhost:8000',
});

/** ML Intelligence — Unified on port 8000 */
export const mlApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_ML_URL || 'http://localhost:8000',
});

