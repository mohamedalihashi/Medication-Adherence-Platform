import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../../providers/patient_provider.dart';
import '../../utils/theme.dart';
import '../../widgets/section_card.dart';
import '../../widgets/status_chip.dart';

class PaymentsScreen extends StatefulWidget {
  const PaymentsScreen({super.key});

  @override
  State<PaymentsScreen> createState() => _PaymentsScreenState();
}

class _PaymentsScreenState extends State<PaymentsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<PatientProvider>().loadPayments();
    });
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<PatientProvider>();
    final items = provider.payments;

    return Scaffold(
      appBar: AppBar(title: const Text('Payment history')),
      body: provider.loading && items.isEmpty
          ? const Center(child: CircularProgressIndicator())
          : items.isEmpty
              ? const EmptyView(message: 'No payments yet', icon: Icons.payments_outlined)
              : RefreshIndicator(
                  onRefresh: () => provider.loadPayments(),
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: items.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (_, i) {
                      final p = items[i];
                      return SectionCard(
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('\$${p.amount.toStringAsFixed(2)}',
                                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                                  const SizedBox(height: 4),
                                  Text('${p.methodLabel} · ${p.reference}',
                                      style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                                  if (p.createdAt != null)
                                    Text(DateFormat.yMMMd().add_jm().format(p.createdAt!),
                                        style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                                ],
                              ),
                            ),
                            StatusChip(p.status),
                          ],
                        ),
                      );
                    },
                  ),
                ),
    );
  }
}
