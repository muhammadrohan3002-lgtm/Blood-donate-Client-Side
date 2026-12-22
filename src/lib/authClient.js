import { createAuthClient } from 'better-auth/react';
import { oneTimeTokenClient } from 'better-auth/client/plugins';
import { apiBaseUrl, TOKEN_STORAGE_KEY } from './api';

export const authClient = createAuthClient({
  baseURL: apiBaseUrl,
  plugins: [oneTimeTokenClient()],
  fetchOptions: {
    credentials: 'include',
    onSuccess: (ctx) => {
      const token = ctx?.response?.headers?.get('set-auth-token');
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      }
    },
    auth: {
      type: 'Bearer',
      token: () => localStorage.getItem(TOKEN_STORAGE_KEY) || undefined,
    },
  },
});
