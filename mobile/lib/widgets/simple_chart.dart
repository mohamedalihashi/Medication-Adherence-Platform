import 'package:flutter/material.dart';

import '../utils/theme.dart';



class SimpleBarChart extends StatelessWidget {

  final String title;

  final List<Map<String, dynamic>> data;

  final Color color;



  const SimpleBarChart({

    super.key,

    required this.title,

    required this.data,

    this.color = AppColors.primary,

  });



  @override

  Widget build(BuildContext context) {

    if (data.isEmpty) {

      return _ChartCard(

        title: title,

        child: const Center(

          child: Text('No data yet', style: TextStyle(color: AppColors.textSecondary, fontSize: 13)),

        ),

      );

    }



    final maxVal = data.fold<double>(0, (m, e) {

      final v = (e['value'] as num?)?.toDouble() ?? 0;

      return v > m ? v : m;

    }).clamp(1, 100);



    return _ChartCard(

      title: title,

      child: SizedBox(

        height: 120,

        child: Row(

          crossAxisAlignment: CrossAxisAlignment.end,

          children: data.map((e) {

            final value = (e['value'] as num?)?.toDouble() ?? 0;

            final label = (e['name'] ?? '').toString();

            final height = (value / maxVal) * 90;

            return Expanded(

              child: Padding(

                padding: const EdgeInsets.symmetric(horizontal: 3),

                child: Column(

                  mainAxisAlignment: MainAxisAlignment.end,

                  children: [

                    Text('${value.round()}%', style: const TextStyle(fontSize: 9, color: AppColors.textSecondary)),

                    const SizedBox(height: 4),

                    Container(

                      height: height,

                      decoration: BoxDecoration(

                        color: color.withOpacity(0.85),

                        borderRadius: BorderRadius.circular(6),

                      ),

                    ),

                    const SizedBox(height: 6),

                    Text(

                      label,

                      maxLines: 1,

                      overflow: TextOverflow.ellipsis,

                      style: const TextStyle(fontSize: 9, color: AppColors.textSecondary),

                      textAlign: TextAlign.center,

                    ),

                  ],

                ),

              ),

            );

          }).toList(),

        ),

      ),

    );

  }

}



class SimpleProgressChart extends StatelessWidget {

  final String title;

  final List<Map<String, dynamic>> data;



  const SimpleProgressChart({super.key, required this.title, required this.data});



  @override

  Widget build(BuildContext context) {

    final total = data.fold<double>(0, (s, e) => s + ((e['value'] as num?)?.toDouble() ?? 0));

    final colors = [AppColors.primary, AppColors.danger, AppColors.warning];



    return _ChartCard(

      title: title,

      child: Column(

        children: [

          if (total > 0)

            ClipRRect(

              borderRadius: BorderRadius.circular(8),

              child: SizedBox(

                height: 14,

                child: Row(

                  children: List.generate(data.length, (i) {

                    final value = (data[i]['value'] as num?)?.toDouble() ?? 0;

                    if (value <= 0) return const SizedBox.shrink();

                    return Expanded(

                      flex: value.round().clamp(1, 999),

                      child: Container(color: colors[i % colors.length]),

                    );

                  }),

                ),

              ),

            )

          else

            const Text('No dose data yet', style: TextStyle(color: AppColors.textSecondary, fontSize: 13)),

          const SizedBox(height: 12),

          ...List.generate(data.length, (i) {

            final e = data[i];

            final value = (e['value'] as num?)?.toDouble() ?? 0;

            return Padding(

              padding: const EdgeInsets.only(bottom: 6),

              child: Row(

                children: [

                  Container(width: 10, height: 10, decoration: BoxDecoration(color: colors[i % colors.length], shape: BoxShape.circle)),

                  const SizedBox(width: 8),

                  Expanded(child: Text((e['name'] ?? '').toString(), style: const TextStyle(fontSize: 13))),

                  Text('${value.round()}', style: const TextStyle(fontWeight: FontWeight.w600)),

                ],

              ),

            );

          }),

        ],

      ),

    );

  }

}



class _ChartCard extends StatelessWidget {

  final String title;

  final Widget child;



  const _ChartCard({required this.title, required this.child});



  @override

  Widget build(BuildContext context) {

    return Container(

      padding: const EdgeInsets.all(16),

      decoration: BoxDecoration(

        color: Colors.white,

        borderRadius: BorderRadius.circular(16),

        border: Border.all(color: AppColors.border),

      ),

      child: Column(

        crossAxisAlignment: CrossAxisAlignment.start,

        children: [

          Text(title, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),

          const SizedBox(height: 14),

          child,

        ],

      ),

    );

  }

}


