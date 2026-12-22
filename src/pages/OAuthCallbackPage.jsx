import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Spinner } from '../components/common/Spinner';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

export function OAuthCallbackPage() {
  useDynamicTitle('Completing Google Sign-In');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { completeOAuthCallback } = useAuth();
  const handledRef = useRef(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const ott = searchParams.get('ott');
    const nextRaw = searchParams.get('next') || '/dashboard';
    const safeNext = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/dashboard';

    completeOAuthCallback(ott)
      .then(() => {
        toast.success('Signed in with Google!');
        navigate(safeNext, { replace: true });
      })
      .catch((err) => {
        const msg = getErrorMessage(err, 'Google sign-in could not be completed.');
        setError(msg);
        toast.error(msg);
      });
  }, [completeOAuthCallback, navigate, searchParams]);

  if (error) {
    return (
      <section className="max-w-md mx-auto px-4 py-20">
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Google Sign-In Failed
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">{error}</p>
            <Link to="/login" className="inline-block">
              <Button>Back to Login</Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    );
  }

  return <Spinner fullScreen label="Completing Google sign-in with Better Auth..." />;
}
