import axios from "axios";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
});

export const getSummary = () => api.get("/summary/").then((r) => r.data);

export const getInsights = () => api.get("/ai/insights/").then((r) => r.data);

export const askAI = (question) =>
    api.post("/ai/ask/", { question }).then((r) => r.data);