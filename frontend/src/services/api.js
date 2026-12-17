
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/assignments",
});

export const getAssignments = () => API.get("/");
export const addAssignment = (data) => API.post("/", data);
export const updateAssignment = (id, data) =>
  API.put(`/${id}`, data);
export const deleteAssignment = (id) =>
  API.delete(`/${id}`);
