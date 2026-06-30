import { HeartPulse, ShieldCheck, Bell, CreditCard } from 'lucide-react';
import Logo from '@/components/common/Logo';

const FEATURES = [
  { icon: HeartPulse, text: 'Track medication adherence in real time' },
  { icon: Bell, text: 'Smart reminders & refill notifications' },
  { icon: CreditCard, text: 'EVC Plus & Sahal mobile money payments' },
  { icon: ShieldCheck, text: 'Secure, role-based healthcare access' },
];

const AuthLayout = ({ title, subtitle, children }) => (
  <div className="flex min-h-screen">
    {/* Brand panel */}
    <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-emerald-600 to-emerald-800 p-12 text-white lg:flex">
      <Logo className="[&_p]:text-white [&_div>div]:bg-white/15" />
      <div className="space-y-6">
        <h2 className="text-3xl font-bold leading-tight">
          Better adherence,
          <br /> healthier lives.
        </h2>
        <p className="max-w-md text-emerald-50/90">
          An intelligent medication adherence and refill management platform built for chronic disease
          patients in Somalia.
        </p>
        <ul className="space-y-3">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm text-emerald-50">{text}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-emerald-100/70">© {new Date().getFullYear()} MedAdhere Platform</p>
    </div>

    {/* Form panel */}
    <div className="flex w-full flex-col items-center justify-center bg-slate-50 px-6 py-12 lg:w-1/2">
      <div className="w-full max-w-md">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  </div>
);

export default AuthLayout;
