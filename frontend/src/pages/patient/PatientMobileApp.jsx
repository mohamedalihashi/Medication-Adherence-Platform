import { Smartphone, Download, Pill, CalendarDays, RefreshCw, CreditCard, Bell } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

const features = [
  { icon: Pill, title: 'Medication tracking', desc: 'Log doses and monitor adherence daily' },
  { icon: CalendarDays, title: 'Appointments', desc: 'Book visits with your assigned doctor' },
  { icon: RefreshCw, title: 'Refill requests', desc: 'Request refills and track status' },
  { icon: CreditCard, title: 'Mobile payments', desc: 'Pay with EVC Plus or Sahal' },
  { icon: Bell, title: 'Notifications', desc: 'Reminders for doses and appointments' },
];

const PatientMobileApp = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-slate-50">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-600 text-white shadow-lg">
          <Smartphone className="h-10 w-10" />
        </div>

        <h1 className="text-3xl font-bold text-gray-900">Mid Care Patient App</h1>
        <p className="mt-3 max-w-lg text-gray-600">
          Patient features are available on the <strong>Mid Care mobile app</strong> (Flutter).
          Download the app on your phone to manage medications, adherence, refills, and appointments.
        </p>

        {user && (
          <p className="mt-4 rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-medium text-emerald-800">
            Signed in as {user.firstName} {user.lastName}
          </p>
        )}

        <div className="mt-10 grid w-full gap-4 text-left sm:grid-cols-2">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <Icon className="mb-2 h-6 w-6 text-emerald-600" />
              <h3 className="font-semibold text-gray-900">{title}</h3>
              <p className="mt-1 text-sm text-gray-600">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 w-full rounded-2xl border border-emerald-200 bg-white p-6 text-left shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Download className="h-5 w-5 text-emerald-600" />
            How to run the app (development)
          </h2>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-gray-900 p-4 text-left text-sm text-emerald-300">
{`cd mobile
flutter pub get
flutter run

# Physical device (same Wi-Fi):
flutter run --dart-define=API_BASE_URL=http://YOUR_PC_IP:5000/api`}
          </pre>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => logout()}>
            Sign out
          </Button>
        </div>

        <p className="mt-8 text-xs text-gray-500">
          Admin, Doctor, and Pharmacist dashboards remain on the web.
        </p>
      </div>
    </div>
  );
};

export default PatientMobileApp;
