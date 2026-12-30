import axios from 'axios';
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});
export const getNotes = (search, signal) => api.get('/notes', { params: { search }, signal });
export const createNote = note => api.post('/notes', note);
export const updateNote = (id, data) => api.put(`/notes/${id}`, data);
export const deleteNote = id => api.delete(`/notes/${id}`);
