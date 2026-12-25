import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { login } from './adminApi';

interface LoginViewProps {
  onSignedIn: (email: string, role: string) => void;
}

/** Admin sign-in. Shows the API's error message verbatim (rate limit, 503, wrong credentials). */
export function LoginView({ onSignedIn }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const { data } = await login(email.trim(), password);
      onSignedIn(data.email, data.role);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Sign-in failed. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink px-6 py-16 text-paper">
      <div className="w-full max-w-sm">
        <p className="eyebrow text-accent">Pioneer Admin</p>
        <h1 className="display-md mt-3">Sign in</h1>
        <p className="mt-3 text-sm leading-relaxed text-mute-2">
          Owner access to inquiries and website analytics.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="admin-email" className="eyebrow text-mute-2">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-sm border border-paper/25 bg-ink px-3.5 py-2.5 text-sm text-paper placeholder:text-mute focus:border-accent focus:outline-none"
              placeholder="admin@pioneerent.in"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="eyebrow text-mute-2">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-sm border border-paper/25 bg-ink px-3.5 py-2.5 text-sm text-paper placeholder:text-mute focus:border-accent focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p role="alert" className="border border-accent/40 bg-accent/10 px-3.5 py-2.5 text-sm leading-relaxed text-accent">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-paper px-4 py-3 text-sm font-bold text-ink transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <a href="/" className="link-underline mt-8 inline-block text-sm font-semibold text-paper/70">
          Back to website
        </a>
      </div>
    </div>
  );
}
