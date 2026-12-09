import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  apiSlice,
  useLoginMutation,
  useSignupMutation,
} from '../features/api/apiSlice';

const getApiErrorMessage = (error) => {
  if (typeof error?.data?.error === 'string') {
    return error.data.error;
  }
  if (error?.status === 'FETCH_ERROR') {
    return 'Cannot reach the API. Check that the backend is running and VITE_API_URL/CORS are configured correctly.';
  }
  if (error?.status === 'PARSING_ERROR') {
    return 'The API returned an invalid response. Check that VITE_API_URL points to the backend /api endpoint.';
  }
  if (typeof error?.error === 'string') {
    return error.error;
  }
  if (Number.isInteger(error?.status)) {
    return `The API request failed (HTTP ${error.status}).`;
  }
  return null;
};

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [login, { isLoading: isLoggingIn, error: loginError }] = useLoginMutation();
  const [signup, { isLoading: isSigningUp, error: signupError }] = useSignupMutation();

  const isSubmitting = isLoggingIn || isSigningUp;
  const activeError = getApiErrorMessage(mode === 'login' ? loginError : signupError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback('');

    try {
      if (mode === 'login') {
        const res = await login({ email: email.trim(), password }).unwrap();
        const token = res?.session?.access_token;

        if (token) {
          localStorage.setItem('access_token', token);
          if (res?.user) {
            localStorage.setItem('auth_user', JSON.stringify(res.user));
          }
          dispatch(apiSlice.util.resetApiState());
          navigate('/products');
        } else {
          setFeedback('Login succeeded, but no access token was returned.');
        }
      } else {
        await signup({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
        }).unwrap();

        setFeedback('Account created! Please sign in with your email and password.');
        setPassword('');
        setMode('login');
      }
    } catch {
      // Handled via activeError state
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 mb-6">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              mode === 'signup'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Signup
          </button>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-1">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          {mode === 'login'
            ? 'Sign in to manage your cart and orders.'
            : 'Register to start shopping and tracking orders.'}
        </p>

        {feedback && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
            {feedback}
          </div>
        )}

        {activeError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
          >
            {activeError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Ali Khan"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
              ? 'Login'
              : 'Signup'}
          </button>
        </form>
      </div>
    </div>
  );
}