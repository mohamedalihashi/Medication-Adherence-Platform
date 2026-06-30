import 'package:flutter/material.dart';

import 'package:intl/intl.dart';

import 'package:provider/provider.dart';

import '../../providers/patient_provider.dart';

import '../../utils/theme.dart';

import '../../widgets/mid_care_widgets.dart';



class DoseScheduleScreen extends StatefulWidget {

  final bool embedded;

  const DoseScheduleScreen({super.key, this.embedded = false});



  @override

  State<DoseScheduleScreen> createState() => _DoseScheduleScreenState();

}



class _DoseScheduleScreenState extends State<DoseScheduleScreen> {

  @override

  void initState() {

    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {

      context.read<PatientProvider>().loadDashboard();

    });

  }



  Future<void> _mark(String id, String status) async {

    final p = context.read<PatientProvider>();

    await p.updateDoseStatus(id, status);

    if (mounted && p.error != null) {

      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(p.error!)));

    }

  }



  List<_TimeGroup> _groupDoses(List doses) {
    final morning = <dynamic>[];
    final afternoon = <dynamic>[];
    final evening = <dynamic>[];
    for (final d in doses) {
      final h = d.scheduledAt?.hour ?? 12;
      if (h < 12) {
        morning.add(d);
      } else if (h < 17) {
        afternoon.add(d);
      } else {
        evening.add(d);
      }
    }
    return [
      if (morning.isNotEmpty) _TimeGroup('Morning', Icons.wb_sunny_outlined, AppColors.primary, morning),
      if (afternoon.isNotEmpty) _TimeGroup('Afternoon', Icons.wb_cloudy_outlined, AppColors.info, afternoon),
      if (evening.isNotEmpty) _TimeGroup('Evening', Icons.nightlight_outlined, const Color(0xFF8B6914), evening),
    ];
  }



  @override

  Widget build(BuildContext context) {

    final provider = context.watch<PatientProvider>();

    final groups = _groupDoses(provider.todayDoses);

    final today = DateFormat('EEEE, MMMM d').format(DateTime.now());



    final body = RefreshIndicator(

      onRefresh: () => provider.loadDashboard(),

      color: AppColors.primary,

      child: ListView(

        padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),

        children: [

          if (!widget.embedded) ...[

            Text('Medication Schedule', style: AppText.display('Medication Schedule', size: 26)),

            const SizedBox(height: 6),

          ],

          Row(

            children: [

              const Icon(Icons.calendar_today, size: 16, color: AppColors.textSecondary),

              const SizedBox(width: 6),

              Text('Today, $today', style: AppText.body('', size: 13)),

            ],

          ),

          const SizedBox(height: 20),

          if (provider.loading && groups.isEmpty)

            const Center(child: Padding(padding: EdgeInsets.all(40), child: CircularProgressIndicator(color: AppColors.primary)))

          else if (groups.isEmpty)

            MidCareCard(child: Text('No medications scheduled for today.', style: AppText.body('')))

          else

            ...groups.expand((g) => [

                  _sectionHeader(g),

                  const SizedBox(height: 12),

                  ...g.doses.map((d) => Padding(

                        padding: const EdgeInsets.only(left: 20, bottom: 14),

                        child: _doseCard(d, g.color),

                      )),

                  const SizedBox(height: 8),

                ]),

        ],

      ),

    );



    if (widget.embedded) return body;

    return Scaffold(backgroundColor: AppColors.background, body: body);

  }



  Widget _sectionHeader(_TimeGroup g) {

    return Row(

      children: [

        Container(

          width: 12,

          height: 12,

          decoration: BoxDecoration(color: g.color, shape: BoxShape.circle),

        ),

        const SizedBox(width: 10),

        Icon(g.icon, size: 18, color: g.color),

        const SizedBox(width: 8),

        Text(g.label, style: TextStyle(fontWeight: FontWeight.w700, color: g.color, fontSize: 15)),

      ],

    );

  }



  Widget _doseCard(dynamic dose, Color accent) {

    final pending = dose.status == 'pending';

    final time = dose.scheduledAt != null ? DateFormat('hh:mm a').format(dose.scheduledAt!) : '';



    return MidCareCard(

      child: Column(

        crossAxisAlignment: CrossAxisAlignment.start,

        children: [

          Row(

            mainAxisAlignment: MainAxisAlignment.spaceBetween,

            children: [

              Text(dose.medicationName, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),

              Container(

                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),

                decoration: BoxDecoration(

                  color: accent.withOpacity(0.15),

                  borderRadius: BorderRadius.circular(8),

                ),

                child: Text(time, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: accent)),

              ),

            ],

          ),

          const SizedBox(height: 4),

          Text(dose.dosage ?? 'As prescribed', style: AppText.body('', size: 13)),

          const SizedBox(height: 12),

          Container(

            width: double.infinity,

            padding: const EdgeInsets.all(12),

            decoration: BoxDecoration(

              color: AppColors.background,

              borderRadius: BorderRadius.circular(12),

            ),

            child: Row(

              children: [

                Icon(Icons.info_outline, size: 16, color: AppColors.textSecondary),

                const SizedBox(width: 8),

                Expanded(child: Text('Take as directed by your doctor', style: AppText.body('', size: 12))),

              ],

            ),

          ),

          const SizedBox(height: 14),

          if (pending)

            SizedBox(

              width: double.infinity,

              child: ElevatedButton.icon(

                onPressed: () => _mark(dose.id, 'taken'),

                icon: const Icon(Icons.check, size: 18),

                label: const Text('Mark as Taken'),

              ),

            )

          else if (dose.status == 'taken')

            Container(

              width: double.infinity,

              padding: const EdgeInsets.symmetric(vertical: 14),

              decoration: BoxDecoration(

                color: AppColors.accentMintLight,

                borderRadius: BorderRadius.circular(14),

              ),

              child: const Row(

                mainAxisAlignment: MainAxisAlignment.center,

                children: [

                  Icon(Icons.check_circle, color: AppColors.primary, size: 18),

                  SizedBox(width: 8),

                  Text('Taken', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w600)),

                ],

              ),

            )

          else

            Container(

              width: double.infinity,

              padding: const EdgeInsets.symmetric(vertical: 14),

              decoration: BoxDecoration(

                color: const Color(0xFFDCEEF8),

                borderRadius: BorderRadius.circular(14),

              ),

              child: const Row(

                mainAxisAlignment: MainAxisAlignment.center,

                children: [

                  Icon(Icons.schedule, color: AppColors.info, size: 18),

                  SizedBox(width: 8),

                  Text('Upcoming', style: TextStyle(color: AppColors.info, fontWeight: FontWeight.w600)),

                ],

              ),

            ),

        ],

      ),

    );

  }

}



class _TimeGroup {

  final String label;

  final IconData icon;

  final Color color;

  final List<dynamic> doses;

  _TimeGroup(this.label, this.icon, this.color, this.doses);

}


