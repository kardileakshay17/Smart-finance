import axios from "axios";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
});

// Dashboard data (totals, chart data, budgets, alerts)
export const getSummary = (days = 30) =>
    api.get("/summary/", { params: { days } }).then((r) => r.data);

// Transactions
export const getTransactions = (limit = 10) =>
    api.get("/transactions/", { params: { limit } }).then((r) => r.data);
export const addTransaction = (data) =>
    api.post("/transactions/", data).then((r) => r.data);
export const deleteTransaction = (id) => api.delete(`/transactions/${id}/`);

// Categories
export const getCategories = () => api.get("/categories/").then((r) => r.data);

// AI
export const getInsights = () => api.get("/ai/insights/").then((r) => r.data);
export const askAI = (question) =>
    api.post("/ai/ask/", { question }).then((r) => r.data);