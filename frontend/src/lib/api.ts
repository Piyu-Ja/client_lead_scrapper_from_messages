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

export const fetchFields = async (userId: string) => {
  const { data } = await api.get(`/fields/${userId}`);
  return data;
};

export const createField = async (userId: string, field: { name: string, description: string }) => {
  const { data } = await api.post(`/fields/${userId}`, field);
  return data;
};

export const deleteField = async (fieldId: string) => {
  const { data } = await api.delete(`/fields/${fieldId}`);
  return data;
};

export const initWhatsappSession = async (userId: string) => {
  const { data } = await api.post(`/whatsapp/session/${userId}`);
  return data;
};

export const checkWhatsappStatus = async (userId: string) => {
  const { data } = await api.get(`/whatsapp/session/${userId}/status`);
  return data;
};

export const getWhatsappQr = async (userId: string) => {
  const { data } = await api.get(`/whatsapp/session/${userId}/qr`);
  return data.qr_code;
};
