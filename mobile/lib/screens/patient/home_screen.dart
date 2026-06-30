import 'package:flutter/material.dart';

import 'package:provider/provider.dart';

import '../../providers/patient_provider.dart';

import '../../utils/constants.dart';

import '../../utils/theme.dart';

import '../../widgets/mid_care_widgets.dart';

import 'dashboard_screen.dart';

import '../medication/dose_schedule_screen.dart';

import '../refill/refills_screen.dart';

import 'reports_screen.dart';

import 'profile_screen.dart';



class HomeScreen extends StatefulWidget {

  const HomeScreen({super.key});



  @override

  State<HomeScreen> createState() => HomeScreenState();

}



class HomeScreenState extends State<HomeScreen> {

  int _index = 0;



  final _pages = const [

    DashboardScreen(),

    DoseScheduleScreen(embedded: true),

    RefillsScreen(embedded: true),

    ReportsScreen(),

    ProfileScreen(embedded: true),

  ];



  void switchTab(int index) => setState(() => _index = index);



  @override

  void initState() {

    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {

      context.read<PatientProvider>().loadNotifications();

    });

  }



  @override

  Widget build(BuildContext context) {

    final unread = context.watch<PatientProvider>().unreadNotifications;



    return Scaffold(

      backgroundColor: AppColors.background,

      appBar: MidCareAppBar(

        notificationCount: unread,

        onBellTap: () => Navigator.pushNamed(context, AppRoutes.notifications),

      ),

      body: IndexedStack(index: _index, children: _pages),

      bottomNavigationBar: MidCareBottomNav(index: _index, onTap: (i) => setState(() => _index = i)),

    );

  }

}


