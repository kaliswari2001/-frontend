import axios from 'axios';

const api = axios.create({
    baseURL: "https://backend-1-iy8q.onrender.com"
})
export default api;