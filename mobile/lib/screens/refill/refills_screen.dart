import 'package:flutter/material.dart';

import 'package:intl/intl.dart';

import 'package:provider/provider.dart';

import '../../models/refill_request.dart';

import '../../providers/patient_provider.dart';

import '../../utils/theme.dart';

import '../../widgets/mid_care_widgets.dart';

import '../payment/payment_screen.dart';



class RefillsScreen extends StatefulWidget {

  final bool embedded;

  const RefillsScreen({super.key, this.embedded = false});



  @override

  State<RefillsScreen> createState() => _RefillsScreenState();

}



class _RefillsScreenState extends State<RefillsScreen> {

  @override

  void initState() {

    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {

      final p = context.read<PatientProvider>();

      p.loadRefills();

      p.loadPrescriptions();

    });

  }



  void _pay(RefillRequest refill) {

    Navigator.push(

      context,

      MaterialPageRoute(builder: (_) => PaymentScreen(refillRequestId: refill.id, amount: refill.totalAmount)),

    );

  }



  Future<void> _requestRefill(String id) async {

    try {

      await context.read<PatientProvider>().requestRefill(id);

      if (mounted) {

        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Refill requested')));

      }

    } catch (e) {

      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));

    }

  }



  @override

  Widget build(BuildContext context) {

    final provider = context.watch<PatientProvider>();

    final refills = provider.refills;

    final activeRx = provider.prescriptions.where((r) => r.status == 'active').toList();

    final pending = refills.where((r) => r.status == 'pending').length;

    final approved = refills.where((r) => r.status == 'approved' || r.status == 'ready' || r.status == 'dispensed').length;



    final body = RefreshIndicator(

      onRefresh: () async {

        await provider.loadRefills();

        await provider.loadPrescriptions();

      },

      color: AppColors.primary,

      child: ListView(

        padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),

        children: [

          if (!widget.embedded) ...[

            Text('Prescription Refills', style: AppText.display('Prescription Refills', size: 26)),

            const SizedBox(height: 6),

          ],

          Text('Manage your medications and refill requests in one place.', style: AppText.body('')),

          const SizedBox(height: 20),

          SingleChildScrollView(

            scrollDirection: Axis.horizontal,

            child: Row(

              children: [

                _statusChip('$pending Pending', AppColors.accentPeach, Icons.schedule),

                const SizedBox(width: 10),

                _statusChip('$approved Approved', AppColors.accentMintLight, Icons.check_circle_outline),

              ],

            ),

          ),

          const SizedBox(height: 24),

          Row(

            mainAxisAlignment: MainAxisAlignment.spaceBetween,

            children: [

              Text('Available for Refill', style: AppText.title('Available for Refill', size: 17)),

            ],

          ),

          const SizedBox(height: 12),

          if (activeRx.isEmpty)

            MidCareCard(child: Text('No active prescriptions.', style: AppText.body('')))

          else

            ...activeRx.map((rx) {

              final med = rx.items.isNotEmpty ? rx.items.first : null;

              return Padding(

                padding: const EdgeInsets.only(bottom: 12),

                child: MidCareCard(

                  child: Column(

                    crossAxisAlignment: CrossAxisAlignment.start,

                    children: [

                      Row(

                        mainAxisAlignment: MainAxisAlignment.spaceBetween,

                        children: [

                          Expanded(

                            child: Text(

                              med != null ? '${med.medicationName} ${med.dosage}' : rx.diagnosis ?? 'Prescription',

                              style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16),

                            ),

                          ),

                          MidCareBadge.active('Active'),

                        ],

                      ),

                      if (med != null)
                        Padding(
                          padding: const EdgeInsets.only(top: 4),
                          child: Text(med.frequency, style: AppText.body('', size: 13)),
                        ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(child: _infoCol('Dosage', med?.dosage ?? '—')),

                          Expanded(child: _infoCol('Doctor', rx.doctorName.isNotEmpty ? rx.doctorName : '—')),

                        ],

                      ),

                      const SizedBox(height: 14),

                      SizedBox(

                        width: double.infinity,

                        child: ElevatedButton.icon(

                          onPressed: () => _requestRefill(rx.id),

                          icon: const Icon(Icons.add, size: 18),

                          label: const Text('Request Refill'),

                        ),

                      ),

                    ],

                  ),

                ),

              );

            }),

          const SizedBox(height: 24),

          Text('Recent Activity', style: AppText.title('Recent Activity', size: 17)),

          const SizedBox(height: 12),

          if (refills.isEmpty)

            MidCareCard(child: Text('No refill activity yet.', style: AppText.body('')))

          else

            ...refills.take(5).map((r) => Padding(

                  padding: const EdgeInsets.only(bottom: 10),

                  child: _activityTile(r),

                )),

        ],

      ),

    );



    if (widget.embedded) return body;

    return Scaffold(backgroundColor: AppColors.background, body: body);

  }



  Widget _statusChip(String label, Color bg, IconData icon) {

    return Container(

      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),

      decoration: BoxDecoration(color: bg.withOpacity(0.6), borderRadius: BorderRadius.circular(16)),

      child: Row(

        children: [

          Icon(icon, size: 18, color: AppColors.textPrimary),

          const SizedBox(width: 8),

          Text(label, style: const TextStyle(fontWeight: FontWeight.w600)),

        ],

      ),

    );

  }



  Widget _infoCol(String label, String value) {

    return Column(

      crossAxisAlignment: CrossAxisAlignment.start,

      children: [

        Text(label.toUpperCase(), style: AppText.label('')),

        const SizedBox(height: 2),

        Text(value, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),

      ],

    );

  }



  Widget _activityTile(RefillRequest r) {

    Color bg;

    IconData icon;

    String title;

    switch (r.status) {

      case 'approved':

      case 'ready':

      case 'dispensed':

        bg = AppColors.accentMintLight;

        icon = Icons.medication;

        title = 'Refill Approved';

        break;

      case 'pending':

        bg = AppColors.accentPeach.withOpacity(0.5);

        icon = Icons.inbox;

        title = 'Request Received';

        break;

      default:

        bg = AppColors.accentPurpleLight;

        icon = Icons.local_shipping_outlined;

        title = r.status.replaceAll('_', ' ').toUpperCase();

    }



    return MidCareCard(

      child: Row(

        children: [

          Container(

            padding: const EdgeInsets.all(10),

            decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(12)),

            child: Icon(icon, color: AppColors.primary),

          ),

          const SizedBox(width: 14),

          Expanded(

            child: Column(

              crossAxisAlignment: CrossAxisAlignment.start,

              children: [

                Text(title, style: const TextStyle(fontWeight: FontWeight.w600)),

                Text(r.medicationName ?? 'Medication', style: AppText.body('', size: 12)),

                if (r.createdAt != null)

                  Text(_timeAgo(r.createdAt!), style: AppText.body('', size: 11)),

              ],

            ),

          ),

          if (!r.isPaid && r.totalAmount > 0 && (r.status == 'approved' || r.status == 'ready'))

            TextButton(onPressed: () => _pay(r), child: const Text('Pay')),

        ],

      ),

    );

  }



  String _timeAgo(DateTime dt) {

    final diff = DateTime.now().difference(dt);

    if (diff.inHours < 24) return '${diff.inHours}h ago';

    if (diff.inDays == 1) return 'Yesterday';

    return DateFormat.MMMd().format(dt);

  }

}


