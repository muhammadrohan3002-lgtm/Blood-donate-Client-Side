import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiBaseUrl, apiClient, TOKEN_STORAGE_KEY } from '../lib/api';
import { authClient } from '../lib/authClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [googleAuthEnabled, setGoogleAuthEnabled] = useState(true);

  const refreshProfile = useCallback(async () => {
    const { data } = await apiClient.get('/auth/me');
    setUser(data);
    return data;
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrapAuth() {
      try {
        const [providersRes, meRes] = await Promise.allSettled([
          apiClient.get('/auth/providers'),
          apiClient.get('/auth/me'),
        ]);

        if (
          active &&
          providersRes.status === 'fulfilled' &&
          typeof providersRes.value?.data?.googleEnabled === 'boolean'
        ) {
          setGoogleAuthEnabled(providersRes.value.data.googleEnabled);
        }

        if (active && meRes.status === 'fulfilled' && meRes.value?.data?.email) {
          setUser(meRes.value.data);
        } else {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          if (active) setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrapAuth();
    return () => {
      active = false;
    };
  }, []);

  const registerDonor = useCallback(async (payload) => {
    const { data, error } = await authClient.signUp.email({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      confirm_password: payload.confirm_password,
      image: payload.avatar || '',
      bloodGroup: payload.bloodGroup,
      district: payload.district,
      upazila: payload.upazila,
    });

    if (error) {
      throw new Error(error.message || 'Registration failed. Please verify your details.');
    }
    return data;
  }, []);

  const loginUser = useCallback(
    async ({ email, password }) => {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });
      if (error) {
        throw new Error(error.message || 'Invalid email or password.');
      }
      return refreshProfile();
    },
    [refreshProfile]
  );

  const loginWithGoogle = useCallback(async (redirectTarget = '/dashboard') => {
    const { data: providers } = await apiClient
      .get('/auth/providers')
      .catch(() => ({ data: { googleEnabled: googleAuthEnabled } }));

    if (providers && providers.googleEnabled === false) {
      throw new Error(
        'Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET configured on the backend server (.env).'
      );
    }

    const safeNext =
      typeof redirectTarget === 'string' && redirectTarget.startsWith('/')
        ? redirectTarget
        : '/dashboard';

    const callbackURL = `${apiBaseUrl}/auth/oauth-success?clientOrigin=${encodeURIComponent(
      window.location.origin
    )}&next=${encodeURIComponent(safeNext)}`;

    const result = await authClient.signIn.social({
      provider: 'google',
      callbackURL,
      errorCallbackURL: `${window.location.origin}/login`,
    });

    if (result?.error) {
      throw new Error(result.error.message || 'Failed to initiate Google sign-in.');
    }
  }, [googleAuthEnabled]);

  const completeOAuthCallback = useCallback(
    async (ott) => {
      if (!ott) {
        throw new Error('Missing Better Auth verification token from Google callback.');
      }
      const { error } = await authClient.oneTimeToken.verify({ token: ott });
      if (error) {
        throw new Error(error.message || 'Failed to verify Google authentication token.');
      }
      return refreshProfile();
    },
    [refreshProfile]
  );

  const updateUserProfile = useCallback(async (updates) => {
    const { data } = await apiClient.patch('/auth/profile', updates);
    setUser(data.user);
    return data.user;
  }, []);

  const logoutUser = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Clear local session regardless of network failure
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        googleAuthEnabled,
        registerDonor,
        loginUser,
        loginWithGoogle,
        completeOAuthCallback,
        updateUserProfile,
        refreshProfile,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
