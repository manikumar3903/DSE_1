import axios from "axios";

const API = "http://127.0.0.1:8000/api/attendance/";

export const getAttendance = () => {
  return axios.get(API);
};

export const getAttendanceById = (id) => {
  return axios.get(`${API}${id}/`);
};

export const addAttendance = (data) => {
  return axios.post(API, data);
};

export const updateAttendance = (id, data) => {
  return axios.put(`${API}${id}/`, data);
};

export const deleteAttendance = (id) => {
  return axios.delete(`${API}${id}/`);
};