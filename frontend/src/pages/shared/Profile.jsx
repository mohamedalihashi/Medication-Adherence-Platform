import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import PageHeader from '@/components/common/PageHeader';
import FormField from '@/components/forms/FormField';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import authService from '@/services/authService';
import { getInitials } from '@/lib/utils';
import { Camera } from 'lucide-react';

const Profile = () => {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [uploading, setUploading] = useState(false);

  const profileForm = useForm({
    defaultValues: {
      firstName: user?.firstName,
      lastName: user?.lastName,
      phoneNumber: user?.phoneNumber,
    },
  });
  const passwordForm = useForm();

  const onUpdateProfile = async (values) => {
    setSavingProfile(true);
    try {
      const res = await authService.updateProfile(values);
      setUser(res.data);
      toast.success('Profile updated');
    } catch (error) {
      toast.error('Update failed', error.response?.data?.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (values) => {
    setSavingPassword(true);
    try {
      await authService.changePassword(values);
      passwordForm.reset();
      toast.success('Password changed');
    } catch (error) {
      toast.error('Change failed', error.response?.data?.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const onImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await authService.updateProfileImage(file);
      setUser(res.data);
      toast.success('Profile image updated');
    } catch (error) {
      toast.error('Upload failed', error.response?.data?.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="My profile" description="Manage your account details and security." />

      <Card className="mb-6">
        <CardContent className="flex items-center gap-4 p-6">
          <div className="relative">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user?.profileImage} />
              <AvatarFallback className="text-lg">{getInitials(user?.firstName, user?.lastName)}</AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 rounded-full bg-primary p-1.5 text-white shadow"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onImageChange} />
          </div>
          <div>
            <p className="text-lg font-medium text-gray-900">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-sm capitalize text-gray-500">{user?.role} · {user?.email}</p>
            {uploading && <p className="text-xs text-gray-400">Uploading...</p>}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Account details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="First name" {...profileForm.register('firstName')} />
              <FormField label="Last name" {...profileForm.register('lastName')} />
            </div>
            <FormField label="Phone number" {...profileForm.register('phoneNumber')} />
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Two-factor authentication</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">
            {user?.twoFactorEnabled
              ? 'Two-factor authentication is enabled on your account.'
              : 'Enable two-factor authentication from Settings for added security.'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
            <FormField
              label="Current password"
              type="password"
              error={passwordForm.formState.errors.currentPassword?.message}
              {...passwordForm.register('currentPassword', { required: 'Required' })}
            />
            <FormField
              label="New password"
              type="password"
              error={passwordForm.formState.errors.newPassword?.message}
              {...passwordForm.register('newPassword', { required: 'Required', minLength: { value: 6, message: 'Minimum 6 characters' } })}
            />
            <Button type="submit" variant="outline" disabled={savingPassword}>
              {savingPassword ? 'Updating...' : 'Update password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
