import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';

export function LoginPage() {
  useDynamicTitle('Login');
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectTarget = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const oauthErr = searchParams.get('error');
    if (oauthErr) {
      setFormError(oauthErr);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    setSubmitting(true);
    try {
      await loginUser({ email: email.trim(), password });
      toast.success('Welcome back to RedPulse!');
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid email or password.');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Card className="shadow-xl">
          <CardContent className="p-7 sm:p-8">
            <div className="text-center mb-7">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
                Welcome Back
              </span>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Sign In to RedPulse
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Access your donor dashboard, urgent requests, and contribution logs.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="login-email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={submitting} className="w-full" size="lg">
                  <LogIn className="h-4 w-4" />
                  {submitting ? 'Signing In...' : 'Login'}
                </Button>
              </div>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                or continue with
              </span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <GoogleSignInButton
              label="Continue with Google"
              redirectTarget={redirectTarget}
              disabled={submitting}
            />

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              New to RedPulse?{' '}
              <Link to="/register" className="font-semibold text-crimson-600 dark:text-crimson-400 hover:underline">
                Join as a Donor
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
