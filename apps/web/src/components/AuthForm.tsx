import { supabase } from '@/lib/supabase';
import { zodResolver } from '@hookform/resolvers/zod';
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
    <div className="mx-auto max-w-sm space-y-4 p-8">
      <h1 className="text-2xl font-bold">{mode === 'login' ? 'Log in' : 'Sign up'}</h1>
      <form className="space-y-3" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <label htmlFor="auth-email" className="block text-sm">
            Email
          </label>
          <input
            id="auth-email"
            className="w-full rounded border px-3 py-2"
            {...register('email')}
          />
          {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="auth-password" className="block text-sm">
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            className="w-full rounded border px-3 py-2"
            {...register('password')}
          />
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {mode === 'login' ? 'Log in' : 'Create account'}
        </button>
      </form>
      <button
        type="button"
        onClick={withGoogle}
        disabled={oauthLoading}
        className="w-full rounded border px-4 py-2 disabled:opacity-50"
      >
        Continue with Google
      </button>
    </div>
  );
}
