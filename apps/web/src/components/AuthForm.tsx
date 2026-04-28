import { supabase } from '@/lib/supabase';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const Schema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'At least 8 characters'),
});
type FormValues = z.infer<typeof Schema>;

interface Props {
  mode: 'login' | 'signup';
  onSuccess: () => void;
}

export function AuthForm({ mode, onSuccess }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(Schema),
  });
  const [oauthLoading, setOauthLoading] = useState(false);

  async function onSubmit(values: FormValues) {
    const { error } =
      mode === 'login'
        ? await supabase.auth.signInWithPassword(values)
        : await supabase.auth.signUp(values);
    if (error) {
      toast.error(error.message);
      return;
    }
    onSuccess();
  }

  async function withGoogle() {
    setOauthLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) toast.error(error.message);
    setOauthLoading(false);
  }

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <main className="relative z-10 mx-auto grid min-h-screen max-w-md grid-rows-[auto_1fr_auto] px-6 py-12">
        <header>
          <Link to="/" className="font-display text-lg italic">
            Eagles Hunt
          </Link>
        </header>

        <div className="flex flex-col justify-center">
          <p className="eyebrow mb-3">{mode === 'login' ? 'Welcome back' : 'New here'}</p>
          <h1 className="font-display text-balance text-5xl font-medium leading-[0.95]">
            {mode === 'login' ? (
              'Pick up where you left off.'
            ) : (
              <>
                Let's <em className="text-[var(--terracotta)]">begin.</em>
              </>
            )}
          </h1>

          <form className="mt-12 space-y-8" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div>
              <label htmlFor="auth-email" className="eyebrow block mb-2">
                Email
              </label>
              <input id="auth-email" type="email" className="field" {...register('email')} />
              {errors.email && (
                <p className="mt-2 text-sm text-[var(--terracotta)]">{errors.email.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="auth-password" className="eyebrow block mb-2">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="field"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-2 text-sm text-[var(--terracotta)]">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? '…' : mode === 'login' ? 'Log in →' : 'Create account →'}
            </button>
          </form>

          <div className="mt-10 flex items-center gap-4">
            <div className="rule-thin flex-1" />
            <span className="font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
              or
            </span>
            <div className="rule-thin flex-1" />
          </div>

          <button
            onClick={withGoogle}
            disabled={oauthLoading}
            type="button"
            className="btn-ghost mt-6 w-full"
          >
            Continue with Google
          </button>

          <p className="mt-12 text-center text-sm text-[var(--muted)]">
            {mode === 'login' ? (
              <>
                No account yet?{' '}
                <Link to="/signup" className="link-underline text-[var(--ink)]">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have one?{' '}
                <Link to="/login" className="link-underline text-[var(--ink)]">
                  Log in
                </Link>
              </>
            )}
          </p>
        </div>

        <footer className="font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
          § The résumé, reconsidered
        </footer>
      </main>
    </>
  );
}
