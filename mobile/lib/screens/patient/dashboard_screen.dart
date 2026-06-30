import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'package:intl/intl.dart';

import 'package:provider/provider.dart';

import '../../providers/auth_provider.dart';

import '../../providers/patient_provider.dart';

import '../../utils/theme.dart';

import '../../widgets/mid_care_widgets.dart';

import 'home_screen.dart';



class DashboardScreen extends StatefulWidget {

  const DashboardScreen({super.key});



  @override

  State<DashboardScreen> createState() => _DashboardScreenState();

}



class _DashboardScreenState extends State<DashboardScreen> {

  @override

  void initState() {

    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {

      context.read<PatientProvider>().loadDashboard();

    });

  }



  String _greeting() {

    final h = DateTime.now().hour;

    if (h < 12) return 'Good Morning';

    if (h < 17) return 'Good Afternoon';

    return 'Good Evening';

  }



  @override

  Widget build(BuildContext context) {

    final user = context.watch<AuthProvider>().user;

    final provider = context.watch<PatientProvider>();

    final stats = provider.stats;

    final doses = provider.todayDoses;

    final adherence = (stats['adherenceRate'] as num?)?.toInt() ?? 0;



    return RefreshIndicator(

      onRefresh: () => provider.loadDashboard(),

      color: AppColors.primary,

      child: ListView(

        padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),

        children: [

          Text(_greeting(), style: AppText.display(_greeting(), size: 26)),

          Text('${user?.firstName ?? 'Patient'}, here is your health summary for today.',

              style: AppText.body('', size: 14)),

          const SizedBox(height: 20),

          MidCareCard(

            child: Row(

              children: [

                Expanded(

                  child: Column(

                    crossAxisAlignment: CrossAxisAlignment.start,

                    children: [

                      Text('ADHERENCE RATE', style: AppText.label('')),

                      const SizedBox(height: 6),

                      Text('$adherence%', style: AppText.display('$adherence%', size: 36)),

                      const SizedBox(height: 4),

                      Row(

                        children: [

                          const Icon(Icons.trending_up, size: 14, color: AppColors.primary),

                          const SizedBox(width: 4),

                          Text('Keep up your routine', style: AppText.body('', size: 12)),

                        ],

                      ),

                    ],

                  ),

                ),

                SizedBox(

                  width: 72,

                  height: 72,

                  child: CustomPaint(

                    painter: _RingPainter(adherence / 100),

                    child: const Center(child: Icon(Icons.favorite, color: AppColors.primary, size: 24)),

                  ),

                ),

              ],

            ),

          ),

          const SizedBox(height: 12),

          Row(

            children: [

              Expanded(

                child: _miniStat(

                  icon: Icons.medication_liquid,

                  iconBg: AppColors.accentPurpleLight,

                  iconColor: AppColors.accentPurple,

                  label: 'Total Meds',

                  value: '${stats['currentMedicines'] ?? 0}',

                  sub: 'Daily doses',

                ),

              ),

              const SizedBox(width: 12),

              Expanded(

                child: _miniStat(

                  icon: Icons.calendar_today,

                  iconBg: AppColors.accentPeach.withOpacity(0.4),

                  iconColor: AppColors.accentOrange,

                  label: 'Pending Refills',

                  value: '${stats['pendingRefills'] ?? 0}',

                  sub: 'Active requests',

                ),

              ),

            ],

          ),

          const SizedBox(height: 24),

          Row(

            mainAxisAlignment: MainAxisAlignment.spaceBetween,

            children: [

              Text("Today's Medication", style: AppText.title("Today's Medication", size: 17)),

              TextButton(

                onPressed: () => context.findAncestorStateOfType<HomeScreenState>()?.switchTab(1),

                child: const Text('View All', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w600)),

              ),

            ],

          ),

          const SizedBox(height: 8),

          if (doses.isEmpty)

            MidCareCard(

              child: Text('No doses scheduled for today.', style: AppText.body('', color: AppColors.textSecondary)),

            )

          else

            ...doses.take(3).map((d) {

              final taken = d.status == 'taken';

              final upcoming = d.status == 'pending';

              return Padding(

                padding: const EdgeInsets.only(bottom: 10),

                child: MidCareCard(

                  child: Row(

                    children: [

                      Container(

                        padding: const EdgeInsets.all(12),

                        decoration: BoxDecoration(

                          color: taken ? AppColors.accentMintLight : AppColors.accentPeach.withOpacity(0.35),

                          borderRadius: BorderRadius.circular(14),

                        ),

                        child: Icon(Icons.medication, color: taken ? AppColors.primary : AppColors.accentOrange),

                      ),

                      const SizedBox(width: 14),

                      Expanded(

                        child: Column(

                          crossAxisAlignment: CrossAxisAlignment.start,

                          children: [

                            Text(d.medicationName, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),

                            Text(

                              '${d.dosage ?? ''}${d.scheduledAt != null ? ' • ${DateFormat.jm().format(d.scheduledAt!)}' : ''}',

                              style: AppText.body('', size: 12),

                            ),

                          ],

                        ),

                      ),

                      taken

                          ? MidCareBadge.taken('Taken')

                          : upcoming

                              ? MidCareBadge.upcoming('Upcoming')

                              : MidCareBadge.pending(d.status),

                    ],

                  ),

                ),

              );

            }),

          const SizedBox(height: 20),

          Text('Quick Actions', style: AppText.title('Quick Actions', size: 17)),

          const SizedBox(height: 12),

          Row(

            children: [

              Expanded(

                child: GestureDetector(

                  onTap: () => context.findAncestorStateOfType<HomeScreenState>()?.switchTab(1),

                  child: Container(

                    padding: const EdgeInsets.symmetric(vertical: 18),

                    decoration: BoxDecoration(

                      color: AppColors.primary,

                      borderRadius: BorderRadius.circular(16),

                    ),

                    child: const Column(

                      children: [

                        Icon(Icons.check_circle_outline, color: Colors.white, size: 28),

                        SizedBox(height: 6),

                        Text('Confirm Dose', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13)),

                      ],

                    ),

                  ),

                ),

              ),

              const SizedBox(width: 12),

              Expanded(

                child: GestureDetector(

                  onTap: () => context.findAncestorStateOfType<HomeScreenState>()?.switchTab(2),

                  child: Container(

                    padding: const EdgeInsets.symmetric(vertical: 18),

                    decoration: BoxDecoration(

                      color: AppColors.accentPurple,

                      borderRadius: BorderRadius.circular(16),

                    ),

                    child: const Column(

                      children: [

                        Icon(Icons.shopping_cart_outlined, color: Colors.white, size: 28),

                        SizedBox(height: 6),

                        Text('Request Refill', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13)),

                      ],

                    ),

                  ),

                ),

              ),

            ],

          ),

          const SizedBox(height: 20),

          Container(

            width: double.infinity,

            padding: const EdgeInsets.all(20),

            decoration: BoxDecoration(

              borderRadius: BorderRadius.circular(20),

              gradient: const LinearGradient(

                colors: [Color(0xFF5B8DEF), Color(0xFF8BA4B8)],

                begin: Alignment.topLeft,

                end: Alignment.bottomRight,

              ),

            ),

            child: Column(

              crossAxisAlignment: CrossAxisAlignment.start,

              children: [

                const Text('Wellness Tip', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 16)),

                const SizedBox(height: 6),

                Text('Stay hydrated while taking your medications.',

                    style: TextStyle(color: Colors.white.withOpacity(0.9), fontSize: 13)),

              ],

            ),

          ),

        ],

      ),

    );

  }



  Widget _miniStat({

    required IconData icon,

    required Color iconBg,

    required Color iconColor,

    required String label,

    required String value,

    required String sub,

  }) {

    return MidCareCard(

      child: Column(

        crossAxisAlignment: CrossAxisAlignment.start,

        children: [

          Container(

            padding: const EdgeInsets.all(8),

            decoration: BoxDecoration(color: iconBg, borderRadius: BorderRadius.circular(10)),

            child: Icon(icon, color: iconColor, size: 18),

          ),

          const SizedBox(height: 10),

          Text(label, style: AppText.body('', size: 12)),

          Text(value, style: AppText.display(value, size: 22)),

          Text(sub, style: AppText.body('', size: 11)),

        ],

      ),

    );

  }

}



class _RingPainter extends CustomPainter {

  final double progress;

  _RingPainter(this.progress);



  @override

  void paint(Canvas canvas, Size size) {

    final center = Offset(size.width / 2, size.height / 2);

    final radius = size.width / 2 - 4;

    final bg = Paint()..color = AppColors.border..style = PaintingStyle.stroke..strokeWidth = 6;

    final fg = Paint()..color = AppColors.primary..style = PaintingStyle.stroke..strokeWidth = 6..strokeCap = StrokeCap.round;

    canvas.drawCircle(center, radius, bg);

    canvas.drawArc(

      Rect.fromCircle(center: center, radius: radius),

      -math.pi / 2,

      2 * math.pi * progress,

      false,

      fg,

    );

  }



  @override

  bool shouldRepaint(covariant _RingPainter old) => old.progress != progress;

}


