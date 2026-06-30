import { useState } from 'react';
import PageHeader from '@/components/common/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useSettings } from '@/context/SettingsContext';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import authService from '@/services/authService';
import { LANGUAGES } from '@/utils/constants';

const SettingsPage = () => {
  const { theme, setTheme, language, setLanguage } = useSettings();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState({
    email: user?.notificationSettings?.email ?? true,
    push: user?.notificationSettings?.push ?? true,
    reminders: user?.notificationSettings?.reminders ?? true,
  });
  const [twoFactor, setTwoFactor] = useState(user?.twoFactorEnabled ?? false);

  const saveServerSettings = async (payload) => {
    setSaving(true);
    try {
      const res = await authService.updateProfile(payload);
      setUser(res.data);
      toast.success('Settings saved');
    } catch (error) {
      toast.error('Failed to save', error.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Theme, language, notifications, and security." />

      <Card>
        <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
        <CardContent className="flex gap-2">
          <Button variant={theme === 'light' ? 'default' : 'outline'} onClick={() => setTheme('light')}>Light</Button>
          <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={() => setTheme('dark')}>Dark</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Language</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {LANGUAGES.map((lang) => (
            <label key={lang.value} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="language"
                checked={language === lang.value}
                onChange={() => {
                  setLanguage(lang.value);
                  saveServerSettings({ language: lang.value });
                }}
              />
              <span className="text-sm">{lang.label}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Notification settings</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {['email', 'push', 'reminders'].map((key) => (
            <label key={key} className="flex items-center justify-between">
              <Label className="capitalize">{key} notifications</Label>
              <input
                type="checkbox"
                checked={notifications[key]}
                onChange={(e) => setNotifications((n) => ({ ...n, [key]: e.target.checked }))}
              />
            </label>
          ))}
          <Button
            disabled={saving}
            onClick={() => saveServerSettings({ notificationSettings: notifications })}
          >
            Save notifications
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Security</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Two-factor authentication</p>
              <p className="text-xs text-gray-500">Add an extra layer of security to your account</p>
            </div>
            <input
              type="checkbox"
              checked={twoFactor}
              onChange={(e) => setTwoFactor(e.target.checked)}
            />
          </label>
          <Button
            variant="outline"
            disabled={saving}
            onClick={() => saveServerSettings({ twoFactorEnabled: twoFactor })}
          >
            Update security
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPage;
