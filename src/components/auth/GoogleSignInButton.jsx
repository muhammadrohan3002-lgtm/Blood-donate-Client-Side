import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getErrorMessage } from '../../lib/api';

let gsiScriptPromise = null;

function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Browser required'));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google script')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error('Failed to load Google Identity Services script.'));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

export function GoogleSignInButton({
  label = 'Continue with Google',
  redirectTarget = '/dashboard',
  disabled = false,
}) {
  const { googleAuth, loginWithGoogle, loginWithGoogleIdToken } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const wrapperRef = useRef(null);
  const gsiContainerRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [gsiFailed, setGsiFailed] = useState(false);

  const useOneTapButton = googleAuth.enabled && googleAuth.mode === 'one-tap' && googleAuth.clientId;

  useEffect(() => {
    if (!useOneTapButton) return undefined;

    let cancelled = false;
    setGsiFailed(false);

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !gsiContainerRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: googleAuth.clientId,
          callback: async (response) => {
            if (!response?.credential) {
              toast.error('Google did not return an ID token.');
              return;
            }
            setBusy(true);
            try {
              await loginWithGoogleIdToken(response.credential);
              toast.success('Signed in with Google!');
              navigate(redirectTarget, { replace: true });
            } catch (err) {
              toast.error(getErrorMessage(err, 'Google sign-in failed.'));
            } finally {
              setBusy(false);
            }
          },
          ux_mode: 'popup',
          itp_support: true,
        });

        gsiContainerRef.current.innerHTML = '';
        const containerWidth = Math.min(
          Math.max(wrapperRef.current?.offsetWidth || 340, 240),
          400
        );

        window.google.accounts.id.renderButton(gsiContainerRef.current, {
          type: 'standard',
          theme: theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: containerWidth,
        });
      })
      .catch(() => {
        if (!cancelled) setGsiFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [
    useOneTapButton,
    googleAuth.clientId,
    theme,
    redirectTarget,
    loginWithGoogleIdToken,
    navigate,
  ]);

  const handleFallbackOrRedirect = async () => {
    setBusy(true);
    try {
      if (googleAuth.enabled && googleAuth.mode === 'oauth-redirect') {
        await loginWithGoogle(redirectTarget);
        return;
      }
      if (!googleAuth.clientId) {
        toast.error('Google Sign-In is waiting for GOOGLE_CLIENT_ID in the server .env file.');
      } else {
        toast.error('Google Sign-In script could not load. Please disable script blockers or refresh.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Google sign-in failed.'));
    } finally {
      setBusy(false);
    }
  };

  if (useOneTapButton && !gsiFailed) {
    return (
      <div ref={wrapperRef} className="w-full flex flex-col items-center justify-center">
        <div
          ref={gsiContainerRef}
          className={`min-h-[42px] flex items-center justify-center ${
            busy || disabled ? 'pointer-events-none opacity-60' : ''
          }`}
        />
        {busy && (
          <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            Verifying Google account with Better Auth...
          </p>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={handleFallbackOrRedirect}
      className="w-full inline-flex items-center justify-center gap-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/80 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-100 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800/80 disabled:opacity-60 disabled:cursor-not-allowed transition"
    >
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.14Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14C6.23 6.86 8.88 4.75 12 4.75Z"
        />
      </svg>
      <span>{busy ? 'Signing in...' : label}</span>
    </button>
  );
}
