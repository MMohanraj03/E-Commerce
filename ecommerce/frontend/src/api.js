import axios from 'axios';

// Shared Axios instance for calling the backend API
const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '') + '/api',
  withCredentials: true, // Send HTTP-only auth cookies automatically
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

// Format price from paise (e.g. 49900) to Indian Rupees (e.g. "₹499")
export const inr = (paise) => '₹' + (paise / 100).toLocaleString('en-IN');

export default api;
