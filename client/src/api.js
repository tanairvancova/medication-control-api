import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api'
});

api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem('token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export const registerUser = (name, email, password) =>
    api.post('/auth/register', { name, email, password });

export const loginUser = (email, password) =>
    api.post('/auth/login', { email, password });

export const fetchProfile = () =>
    api.get('/profile');

export const fetchMedications = (search = '') =>
    api.get('/medications', {
        params: { search }
    });

export const addMedication = (medication) =>
    api.post('/medications', medication);

export const updateMedication = (id, medication) =>
    api.put(`/medications/${id}`, medication);

export const deleteMedication = (id) =>
    api.delete(`/medications/${id}`);

// Получение отметок о приёме за определённую дату
export const fetchIntakes = (date) =>
    api.get('/intakes', {
        params: { date }
    });

// Установка или снятие отметки о приёме
export const updateIntake = (medicationId, date, taken) =>
    api.put(`/intakes/${medicationId}`, {
        date,
        taken
    });