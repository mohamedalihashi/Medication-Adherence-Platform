import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CheckCircle2 } from 'lucide-react';
import AuthLayout from '@/components/layouts/AuthLayout';
import FormField from '@/components/forms/FormField';
import { Button } from '@/components/ui/button';
import authService from '@/services/authService';
import { useToast } from '@/hooks/useToast';

const ResetPassword = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const onSubmit = async ({ password }) => {
    setSubmitting(true);
    try {
      await authService.resetPassword({ token, password });
      setDone(true);
      toast.success('Password reset', 'You can now sign in with your new password.');
      setTimeout(() => navigate('/login', { replace: true }), 1500);
    } catch (error) {
      toast.error('Reset failed', error.response?.data?.message || 'The link may be invalid or expired.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <AuthLayout title="Invalid link" subtitle="This password reset link is missing its token.">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          The reset link is invalid. Please request a new one.
        </div>
        <p className="mt-6 text-center text-sm text-gray-500">
          <Link to="/forgot-password" className="font-medium text-primary hover:underline">
            Request a new link
          </Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password for your account.">
      {done ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5" />
          Password updated. Redirecting to sign in...
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            label="New password"
            name="password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Minimum 6 characters' },
            })}
          />
          <FormField
            label="Confirm password"
            name="confirmPassword"
            type="password"
            placeholder="••••••••"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === watch('password') || 'Passwords do not match',
            })}
          />
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Updating...' : 'Reset password'}
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-gray-500">
        <Link to="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default ResetPassword;
