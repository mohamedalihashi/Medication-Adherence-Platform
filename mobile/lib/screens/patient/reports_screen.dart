import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'package:provider/provider.dart';

import '../../providers/patient_provider.dart';

import '../../utils/theme.dart';

import '../../widgets/mid_care_widgets.dart';

import '../../widgets/simple_chart.dart';



class ReportsScreen extends StatefulWidget {

  const ReportsScreen({super.key});



  @override

  State<ReportsScreen> createState() => _ReportsScreenState();

}



class _ReportsScreenState extends State<ReportsScreen> {

  @override

  void initState() {

    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {

      context.read<PatientProvider>().loadDashboard();

    });

  }



  @override

  Widget build(BuildContext context) {

    final provider = context.watch<PatientProvider>();

    final stats = provider.stats;

    final charts = provider.charts;

    final adherence = (stats['adherenceRate'] as num?)?.toInt() ?? 0;

    final completed = stats['completedDoses'] ?? 0;

    final weekly = (charts['weeklyAdherence'] as List? ?? []).cast<Map<String, dynamic>>();

    final monthly = (charts['monthlyAdherence'] as List? ?? []).cast<Map<String, dynamic>>();



    return RefreshIndicator(

      onRefresh: () => provider.loadDashboard(),

      color: AppColors.primary,

      child: ListView(

        padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),

        children: [

          Text('Doing Great!', style: AppText.display('Doing Great!', size: 26)),

          const SizedBox(height: 6),

          Text(

            'Your medication adherence is ${adherence}%. Keep maintaining your healthy routine!',

            style: AppText.body(''),

          ),

          const SizedBox(height: 20),

          Container(

            padding: const EdgeInsets.all(20),

            decoration: BoxDecoration(

              color: AppColors.accentMintLight.withOpacity(0.5),

              borderRadius: BorderRadius.circular(20),

            ),

            child: Column(

              children: [

                Row(

                  mainAxisAlignment: MainAxisAlignment.spaceBetween,

                  children: [

                    Column(

                      crossAxisAlignment: CrossAxisAlignment.start,

                      children: [

                        Text('Weekly Score', style: AppText.title('Weekly Score', size: 16)),

                        Text('Based on $completed check-ins', style: AppText.body('', size: 12)),

                      ],

                    ),

                    Row(

                      children: [

                        const Icon(Icons.trending_up, color: AppColors.primary, size: 18),

                        const SizedBox(width: 4),

                        Text('Excellent', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w600)),

                      ],

                    ),

                  ],

                ),

                const SizedBox(height: 20),

                SizedBox(

                  width: 120,

                  height: 120,

                  child: CustomPaint(

                    painter: _ScoreRing(adherence / 100),

                    child: Center(

                      child: Text('$adherence%', style: AppText.display('$adherence%', size: 28)),

                    ),

                  ),

                ),

              ],

            ),

          ),

          const SizedBox(height: 20),

          SimpleBarChart(title: 'Weekly Trend', data: weekly, color: AppColors.primary),

          const SizedBox(height: 12),

          SimpleBarChart(title: 'Monthly Outlook', data: monthly, color: AppColors.accentPurple),

          if (monthly.isNotEmpty) ...[

            const SizedBox(height: 12),

            MidCareCard(

              child: Column(

                crossAxisAlignment: CrossAxisAlignment.start,

                children: [

                  Text('Peak Monthly Adherence', style: AppText.label('')),

                  const SizedBox(height: 8),

                  ...monthly.map((m) => Padding(

                        padding: const EdgeInsets.only(bottom: 6),

                        child: Row(

                          mainAxisAlignment: MainAxisAlignment.spaceBetween,

                          children: [

                            Text('${m['name']}', style: const TextStyle(fontWeight: FontWeight.w500)),

                            Text('${m['value']}%', style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.primary)),

                          ],

                        ),

                      )),

                ],

              ),

            ),

          ],

          const SizedBox(height: 16),

          MidCareCard(

            child: Row(

              crossAxisAlignment: CrossAxisAlignment.start,

              children: [

                Container(

                  padding: const EdgeInsets.all(10),

                  decoration: BoxDecoration(

                    color: AppColors.accentMintLight,

                    borderRadius: BorderRadius.circular(12),

                  ),

                  child: const Icon(Icons.lightbulb_outline, color: AppColors.primary),

                ),

                const SizedBox(width: 14),

                Expanded(

                  child: Column(

                    crossAxisAlignment: CrossAxisAlignment.start,

                    children: [

                      Text('Daily Insight', style: AppText.title('Daily Insight', size: 15)),

                      const SizedBox(height: 4),

                      Text('Taking your afternoon meds with tea helps you remember better!',

                          style: AppText.body('', size: 13)),

                    ],

                  ),

                ),

              ],

            ),

          ),

        ],

      ),

    );

  }

}



class _ScoreRing extends CustomPainter {

  final double progress;

  _ScoreRing(this.progress);



  @override

  void paint(Canvas canvas, Size size) {

    final center = Offset(size.width / 2, size.height / 2);

    final radius = size.width / 2 - 6;

    final bg = Paint()..color = Colors.white..style = PaintingStyle.stroke..strokeWidth = 10;

    final fg = Paint()..color = AppColors.primary..style = PaintingStyle.stroke..strokeWidth = 10..strokeCap = StrokeCap.round;

    canvas.drawCircle(center, radius, bg);

    canvas.drawArc(Rect.fromCircle(center: center, radius: radius), -math.pi / 2, 2 * math.pi * progress, false, fg);

  }



  @override

  bool shouldRepaint(covariant _ScoreRing old) => old.progress != progress;

}


