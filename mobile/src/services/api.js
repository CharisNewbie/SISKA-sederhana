import axios from 'axios';
import { Alert } from 'react-native';

const API_BASE_URL = 'http://localhost:8888/411231190_charis%20yoga%20mahendra_uas/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getMahasiswa = async (query = '') => {
  try {
    const params = query ? { q: query } : {};
    const response = await api.get('/mahasiswa.php', { params });
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Gagal mengambil data mahasiswa';
    throw new Error(message);
  }
};

export const getMahasiswaById = async (id) => {
  try {
    const response = await api.get('/mahasiswa.php', { params: { id } });
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Gagal mengambil data mahasiswa';
    throw new Error(message);
  }
};

export const addMahasiswa = async (data) => {
  try {
    const response = await api.post('/mahasiswa.php', data);
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Gagal menambah data mahasiswa';
    throw new Error(message);
  }
};

export const updateMahasiswa = async (data) => {
  try {
    const response = await api.put('/mahasiswa.php', data);
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Gagal memperbarui data mahasiswa';
    throw new Error(message);
  }
};

export const deleteMahasiswa = async (id) => {
  try {
    const response = await api.delete('/mahasiswa.php', { params: { id } });
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Gagal menghapus data mahasiswa';
    throw new Error(message);
  }
};

export default api;
