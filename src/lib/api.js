import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'redpulse-access-token';

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.error('[RedPulse] VITE_API_URL is missing in production build.');
}

export const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5001')
  .trim()
  .replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message) return error.message;
  return fallback;
}

/**
 * Uploads an image file to ImgBB using `VITE_IMGBB_API_KEY`.
 */
export async function uploadAvatarToImgBB(file) {
  const apiKey = (import.meta.env.VITE_IMGBB_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('ImgBB API key (VITE_IMGBB_API_KEY) is not configured in .env. Paste an image URL instead.');
  }
  const formData = new FormData();
  formData.append('image', file);
  const response = await axios.post(`https://api.imgbb.com/1/upload?key=${apiKey}`, formData);
  const url = response?.data?.data?.display_url || response?.data?.data?.url;
  if (!url) throw new Error('Failed to get uploaded avatar URL from ImgBB.');
  return url;
}
