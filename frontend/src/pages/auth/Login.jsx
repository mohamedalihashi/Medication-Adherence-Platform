import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import AuthLayout from '@/components/layouts/AuthLayout';
import FormField from '@/components/forms/FormField';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

const Login = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const user = await login(values);
      toast.success('Welcome back', `Signed in as ${user.firstName}`);
      const from = location.state?.from?.pathname || `/${user.role}`;
      navigate(from, { replace: true });
    } catch (error) {
      toast.error('Login failed', error.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome Back!" subtitle="Login to your MediCare+ account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Email Address"
          name="email"
          type="email"
          placeholder="Enter your email"
          error={errors.email?.message}
          {...register('email', { required: 'Email is required' })}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register('password', { required: 'Password is required' })}
        />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Login'}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Login;
