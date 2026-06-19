import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

export const fetchConversations = async (userId: string) => {
  const { data } = await api.get(`/conversations/${userId}`);
  return data;
};

export const extractData = async (conversationId: string) => {
  const { data } = await api.post(`/conversations/${conversationId}/extract`);
  return data;
};

export const fetchExtractedData = async (userId: string) => {
  const { data } = await api.get(`/extracted-data/${userId}`);
  return data;
};
