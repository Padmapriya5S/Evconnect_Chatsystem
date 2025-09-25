// src/services/api.ts
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL ?? "http://localhost:8000";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Example functions (adjust to your backend routes)
export const getChannels = async () => {
  const res = await api.get("/channels");
  return res.data;
};

export const getUsers = async () => {
  const res = await api.get("/users");
  return res.data;
};

export const getMessages = async (channelId: string) => {
  const res = await api.get(`/channels/${channelId}/messages`);
  return res.data;
};
