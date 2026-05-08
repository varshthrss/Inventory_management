import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
});

export const uploadCsv = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return API.post("/stock/upload", formData);
};

export const getReconciliation = (date) =>
  API.get(`/reconciliation?date=${date}`);