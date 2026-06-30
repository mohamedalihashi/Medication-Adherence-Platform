import { useContext } from 'react';
import { ToastContext } from '@/components/ui/toaster';

/**
 * Lightweight toast hook backed by a global toast provider.
 */
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToasterProvider');
  return ctx;
};

export default useToast;
