import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../../providers/patient_provider.dart';
import '../../utils/theme.dart';
import '../../widgets/section_card.dart';
import '../../widgets/status_chip.dart';

class PrescriptionsScreen extends StatefulWidget {
  const PrescriptionsScreen({super.key});

  @override
  State<PrescriptionsScreen> createState() => _PrescriptionsScreenState();
}

class _PrescriptionsScreenState extends State<PrescriptionsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<PatientProvider>().loadPrescriptions();
    });
  }

  Future<void> _requestRefill(String id) async {
    try {
      await context.read<PatientProvider>().requestRefill(id);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Refill requested'), backgroundColor: AppColors.primary),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString()), backgroundColor: AppColors.danger),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<PatientProvider>();
    final items = provider.prescriptions;

    if (provider.loading && items.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }
    if (items.isEmpty) {
      return const EmptyView(message: 'No prescriptions yet', icon: Icons.description_outlined);
    }

    return RefreshIndicator(
      onRefresh: () => provider.loadPrescriptions(),
      child: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: items.length,
        separatorBuilder: (_, __) => const SizedBox(height: 12),
        itemBuilder: (_, i) {
          final rx = items[i];
          return SectionCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(rx.diagnosis ?? 'Prescription',
                          style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),
                    ),
                    StatusChip(rx.status),
                  ],
                ),
                const SizedBox(height: 4),
                Text('${rx.doctorName} · ${rx.verificationCode}',
                    style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                if (rx.issuedDate != null)
                  Text(DateFormat.yMMMd().format(rx.issuedDate!),
                      style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                const Divider(height: 20),
                ...rx.items.map((it) => Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Icon(Icons.medication_outlined, size: 18, color: AppColors.primary),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text('${it.medicationName} — ${it.dosage}, ${it.frequency}',
                                style: const TextStyle(fontSize: 13)),
                          ),
                        ],
                      ),
                    )),
                const SizedBox(height: 8),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: () => _requestRefill(rx.id),
                    icon: const Icon(Icons.refresh, size: 18),
                    label: const Text('Request refill'),
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
