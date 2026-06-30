import 'package:flutter/material.dart';

import 'package:intl/intl.dart';

import '../models/dose_log.dart';

import '../utils/theme.dart';

import 'status_chip.dart';



class DoseTile extends StatelessWidget {

  final DoseLog dose;

  final VoidCallback? onTaken;

  final VoidCallback? onMissed;

  final bool compact;



  const DoseTile({

    super.key,

    required this.dose,

    this.onTaken,

    this.onMissed,

    this.compact = false,

  });



  @override

  Widget build(BuildContext context) {

    final isPending = dose.status == 'pending';

    final time = dose.scheduledAt != null ? DateFormat.jm().format(dose.scheduledAt!) : '—';



    return Row(

      crossAxisAlignment: CrossAxisAlignment.start,

      children: [

        Container(

          padding: const EdgeInsets.all(10),

          decoration: BoxDecoration(

            color: AppColors.primary.withOpacity(0.1),

            borderRadius: BorderRadius.circular(12),

          ),

          child: const Icon(Icons.medication, color: AppColors.primary, size: 20),

        ),

        const SizedBox(width: 12),

        Expanded(

          child: Column(

            crossAxisAlignment: CrossAxisAlignment.start,

            children: [

              Text(dose.medicationName, style: const TextStyle(fontWeight: FontWeight.w600)),

              if (!compact && dose.dosage != null && dose.dosage!.isNotEmpty)

                Text(dose.dosage!, style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),

              const SizedBox(height: 4),

              Row(

                children: [

                  const Icon(Icons.schedule, size: 14, color: AppColors.textSecondary),

                  const SizedBox(width: 4),

                  Text(time, style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),

                  const SizedBox(width: 8),

                  StatusChip(dose.status),

                ],

              ),

            ],

          ),

        ),

        if (isPending && onTaken != null && onMissed != null) ...[

          const SizedBox(width: 8),

          Column(

            children: [

              _actionBtn(Icons.check, AppColors.primary, onTaken!),

              const SizedBox(height: 6),

              _actionBtn(Icons.close, AppColors.danger, onMissed!),

            ],

          ),

        ],

      ],

    );

  }



  Widget _actionBtn(IconData icon, Color color, VoidCallback onTap) {

    return InkWell(

      onTap: onTap,

      borderRadius: BorderRadius.circular(8),

      child: Container(

        padding: const EdgeInsets.all(6),

        decoration: BoxDecoration(

          color: color.withOpacity(0.12),

          borderRadius: BorderRadius.circular(8),

        ),

        child: Icon(icon, size: 18, color: color),

      ),

    );

  }

}


