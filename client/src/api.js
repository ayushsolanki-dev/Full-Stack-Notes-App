import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "https://notes-app-backend-zuru.onrender.com",
  timeout: 10000,
});

export const getNotes = (search, signal) =>
  api.get("/api/notes", { params: { search }, signal });

export const createNote = (note) => api.post("/api/notes", note);

export const updateNote = (id, data) => api.put(`/api/notes/${id}`, data);

export const deleteNote = (id) => api.delete(`/api/notes/${id}`);
