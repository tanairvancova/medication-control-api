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

export const registerUser = (name, email, password) => {
    return api.post('/auth/register', {
        name,
        email,
        password
    });
};

export const loginUser = (email, password) => {
    return api.post('/auth/login', {
        email,
        password
    });
};

export const fetchProfile = () => {
    return api.get('/profile');
};

export const fetchMedications = (search = '') => {
    return api.get('/medications', {
        params: { search }
    });
};

export const addMedication = (medication) => {
    return api.post('/medications', medication);
};

export const updateMedication = (id, medication) => {
    return api.put(`/medications/${id}`, medication);
};

export const deleteMedication = (id) => {
    return api.delete(`/medications/${id}`);
};