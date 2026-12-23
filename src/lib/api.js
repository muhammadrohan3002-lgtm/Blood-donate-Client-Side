import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'redpulse-access-token';

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.error('[RedPulse] VITE_API_URL is missing in production build.');
}

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5001')
  .trim()
  .replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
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

function compressImageToDataUrl(file, maxSize = 220) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for image compression.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads an image file to ImgBB using `VITE_IMGBB_API_KEY`,
 * or compresses to a compact data URL fallback when no key is set locally.
 */
export async function uploadAvatarToImgBB(file) {
  const apiKey = (import.meta.env.VITE_IMGBB_API_KEY || '').trim();
  if (!apiKey) {
    return compressImageToDataUrl(file);
  }
  const formData = new FormData();
  formData.append('image', file);
  const response = await axios.post(`https://api.imgbb.com/1/upload?key=${apiKey}`, formData);
  const url = response?.data?.data?.display_url || response?.data?.data?.url;
  if (!url) throw new Error('Failed to get uploaded avatar URL from ImgBB.');
  return url;
}
