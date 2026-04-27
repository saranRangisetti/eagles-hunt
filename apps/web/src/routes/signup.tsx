import { AuthForm } from '@/components/AuthForm';
import { createFileRoute, useNavigate } from '@tanstack/react-router';

export const Route = createFileRoute('/signup')({
  component: function Signup() {
    const navigate = useNavigate();
    return <AuthForm mode="signup" onSuccess={() => navigate({ to: '/dashboard' })} />;
  },
});
