import { AuthForm } from '@/components/AuthForm';
import { createFileRoute, useNavigate } from '@tanstack/react-router';

export const Route = createFileRoute('/login')({
  component: function Login() {
    const navigate = useNavigate();
    return <AuthForm mode="login" onSuccess={() => navigate({ to: '/dashboard' })} />;
  },
});
