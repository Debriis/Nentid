import axios from 'axios'

const API = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } })

API.interceptors.request.use(cfg => {
  const t = localStorage.getItem('nx_token')
  if (t) cfg.headers.Authorization = `Bearer ${t}`
  return cfg
})

API.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401 || err.response?.status === 403) {
    localStorage.clear(); window.location.href = '/login'
  }
  return Promise.reject(err)
})

export const registerUser   = d  => API.post('/register', d)
export const loginUser      = d  => API.post('/login', d)
export const getUser        = () => API.get('/user')
export const getDocuments   = () => API.get('/documents')
export const deleteDocument = id => API.delete(`/documents/${id}`)
export const addDocument    = fd => API.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
export default API
