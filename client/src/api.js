import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// Добавляем JWT к запросам, если пользователь авторизован
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Авторизация
export const registerUser = (email, password) =>
  api.post('/auth/register', { email, password })

export const loginUser = (email, password) =>
  api.post('/auth/login', { email, password })

export const fetchProfile = () =>
  api.get('/profile')

// Работа с лекарствами
export const fetchMedications = (search = '') =>
  api.get('/medications', {
    params: { search },
  })

export const addMedication = (medication) =>
  api.post('/medications', medication)

export const updateMedication = (id, medication) =>
  api.put(`/medications/${id}`, medication)

export const deleteMedication = (id) =>
  api.delete(`/medications/${id}`)