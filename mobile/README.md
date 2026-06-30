# Mid Care — Patient Mobile App (Flutter)



Patient-facing mobile app for the Medication Adherence & Refill Management Platform. UI matches the **Mid Care / HealthBuddy** Stitch design.



## Screens



| Tab | Screen |

|-----|--------|

| Home | Dashboard — adherence, today's meds, quick actions |

| Schedule | Medication schedule with timeline + mark taken |

| Refills | Request refills, recent activity, pay approved refills |

| Reports | Weekly/monthly adherence charts & insights |

| Profile | Personal info, medical summary, care team, settings |



Also: Splash, Login, Payment (EVC Plus / Sahal), Appointments, Notifications.



## Setup



1. Install [Flutter SDK](https://docs.flutter.dev/get-started/install) and add to PATH.

2. Start the backend (`cd backend && npm run dev`).

3. Run the app:



```bash

cd mobile

flutter pub get

flutter run



# Physical device on same Wi-Fi:

flutter run --dart-define=API_BASE_URL=http://YOUR_PC_IP:5000/api

```



## Notes



- Login uses **email + password** (backend API). Admin creates patient accounts.

- Patient web dashboard is disabled — patients use this app only.

- Admin / Doctor / Pharmacist use the React web app.


