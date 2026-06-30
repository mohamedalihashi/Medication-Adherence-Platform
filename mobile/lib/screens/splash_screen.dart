import 'package:flutter/material.dart';

import 'package:provider/provider.dart';

import '../providers/auth_provider.dart';

import '../utils/constants.dart';

import '../utils/theme.dart';



class SplashScreen extends StatefulWidget {

  const SplashScreen({super.key});



  @override

  State<SplashScreen> createState() => _SplashScreenState();

}



class _SplashScreenState extends State<SplashScreen> with SingleTickerProviderStateMixin {

  late final AnimationController _progress;



  @override

  void initState() {

    super.initState();

    _progress = AnimationController(vsync: this, duration: const Duration(seconds: 2))..forward();

    _bootstrap();

  }



  @override

  void dispose() {

    _progress.dispose();

    super.dispose();

  }



  Future<void> _bootstrap() async {

    await Future.wait([

      context.read<AuthProvider>().bootstrap(),

      Future.delayed(const Duration(milliseconds: 2200)),

    ]);

    if (!mounted) return;

    final auth = context.read<AuthProvider>();

    Navigator.pushReplacementNamed(

      context,

      auth.status == AuthStatus.authenticated ? AppRoutes.home : AppRoutes.login,

    );

  }



  @override

  Widget build(BuildContext context) {

    return Scaffold(

      body: Container(

        decoration: const BoxDecoration(

          gradient: LinearGradient(

            begin: Alignment.topCenter,

            end: Alignment.bottomCenter,

            colors: [AppColors.splashStart, AppColors.splashEnd, Colors.white],

          ),

        ),

        child: SafeArea(

          child: Column(

            children: [

              const Spacer(flex: 2),

              Container(

                width: 120,

                height: 120,

                decoration: BoxDecoration(

                  color: Colors.white,

                  borderRadius: BorderRadius.circular(32),

                  boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.08), blurRadius: 24, offset: const Offset(0, 8))],

                ),

                child: const Icon(Icons.spa, size: 56, color: AppColors.primary),

              ),

              const SizedBox(height: 28),

              Text('Mid Care', style: AppText.display('Mid Care', size: 36, color: AppColors.primary)),

              const SizedBox(height: 12),

              Container(

                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),

                decoration: BoxDecoration(

                  color: AppColors.accentPurple,

                  borderRadius: BorderRadius.circular(20),

                ),

                child: const Text('HealthBuddy', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13)),

              ),

              const Spacer(flex: 2),

              const Text('Preparing your care...', style: TextStyle(color: AppColors.textSecondary, fontSize: 14)),

              const SizedBox(height: 16),

              Padding(

                padding: const EdgeInsets.symmetric(horizontal: 80),

                child: AnimatedBuilder(

                  animation: _progress,

                  builder: (_, __) => ClipRRect(

                    borderRadius: BorderRadius.circular(4),

                    child: LinearProgressIndicator(

                      value: _progress.value,

                      minHeight: 3,

                      backgroundColor: AppColors.border,

                      color: AppColors.primary.withOpacity(0.4),

                    ),

                  ),

                ),

              ),

              const SizedBox(height: 40),

              Row(

                mainAxisAlignment: MainAxisAlignment.center,

                children: [

                  _dot(AppColors.accentMint),

                  const SizedBox(width: 8),

                  _dot(AppColors.accentPurpleLight),

                  const SizedBox(width: 8),

                  _dot(AppColors.accentPeach),

                ],

              ),

              const SizedBox(height: 32),

            ],

          ),

        ),

      ),

    );

  }



  Widget _dot(Color c) => Container(width: 8, height: 8, decoration: BoxDecoration(color: c, shape: BoxShape.circle));

}


