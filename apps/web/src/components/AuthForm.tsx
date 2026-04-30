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
    <div className="relative min-h-screen overflow-hidden">
      <div className="orb left-[-15%] top-[-10%] h-[500px] w-[500px] bg-[var(--violet)]" />
      <div className="orb right-[-10%] bottom-[-10%] h-[500px] w-[500px] bg-[var(--cyan)]" />
      <div className="noise" aria-hidden />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col px-6 py-12">
        <Link to="/" className="font-display text-xl font-semibold gradient-text">
          Eagles Hunt
        </Link>

        <div className="my-auto">
          <span className="chip" data-color={mode === 'login' ? 'cyan' : 'pink'}>
            {mode === 'login' ? 'Welcome back' : 'New here'}
          </span>
          <h1 className="font-display mt-4 text-balance text-5xl font-semibold leading-[0.95]">
            {mode === 'login' ? (
              'Pick up where you left off.'
            ) : (
              <>
                Let's <span className="gradient-text">begin.</span>
              </>
            )}
          </h1>

          <form className="mt-10 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div>
              <label htmlFor="auth-email" className="eyebrow mb-2 block">
                Email
              </label>
              <input id="auth-email" type="email" className="field" {...register('email')} />
              {errors.email && (
                <p className="mt-2 text-sm text-[var(--pink)]">{errors.email.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="auth-password" className="eyebrow mb-2 block">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="field"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-2 text-sm text-[var(--pink)]">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full justify-center"
            >
              {isSubmitting ? '...' : mode === 'login' ? 'Log in →' : 'Create account →'}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-[var(--rule)]" />
            <span className="font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
              or
            </span>
            <div className="h-px flex-1 bg-[var(--rule)]" />
          </div>

          <button
            onClick={withGoogle}
            disabled={oauthLoading}
            type="button"
            className="btn-ghost w-full justify-center"
          >
            Continue with Google
          </button>

          <p className="mt-10 text-center text-sm text-[var(--text-2)]">
            {mode === 'login' ? (
              <>
                No account?{' '}
                <Link to="/signup" className="link-underline text-[var(--text)]">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have one?{' '}
                <Link to="/login" className="link-underline text-[var(--text)]">
                  Log in
                </Link>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
