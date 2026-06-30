import 'package:flutter/material.dart';

import 'package:provider/provider.dart';



import 'providers/auth_provider.dart';

import 'providers/patient_provider.dart';

import 'utils/constants.dart';

import 'utils/theme.dart';

import 'screens/splash_screen.dart';

import 'screens/auth/login_screen.dart';

import 'screens/auth/register_screen.dart';

import 'screens/patient/home_screen.dart';

import 'screens/patient/notifications_screen.dart';

import 'screens/patient/settings_screen.dart';

import 'screens/patient/edit_profile_screen.dart';

import 'screens/medication/dose_schedule_screen.dart';

import 'screens/payment/payments_screen.dart';

import 'screens/appointment/appointments_screen.dart';



void main() {

  runApp(const MidCareApp());

}



class MidCareApp extends StatelessWidget {

  const MidCareApp({super.key});



  @override

  Widget build(BuildContext context) {

    return MultiProvider(

      providers: [

        ChangeNotifierProvider(create: (_) => AuthProvider()),

        ChangeNotifierProvider(create: (_) => PatientProvider()),

      ],

      child: MaterialApp(

        title: 'Mid Care',

        debugShowCheckedModeBanner: false,

        theme: AppTheme.light,

        initialRoute: AppRoutes.splash,

        routes: {

          AppRoutes.splash: (_) => const SplashScreen(),

          AppRoutes.login: (_) => const LoginScreen(),

          AppRoutes.register: (_) => const RegisterScreen(),

          AppRoutes.home: (_) => const HomeScreen(),

          AppRoutes.medications: (_) => const DoseScheduleScreen(),

          AppRoutes.doseSchedule: (_) => const DoseScheduleScreen(),

          AppRoutes.payments: (_) => const PaymentsScreen(),

          AppRoutes.appointments: (_) => const AppointmentsScreen(),

          AppRoutes.notifications: (_) => const NotificationsScreen(),

          AppRoutes.settings: (_) => const SettingsScreen(),

          AppRoutes.editProfile: (_) => const EditProfileScreen(),

        },

      ),

    );

  }

}


