import 'package:flutter/material.dart';

import 'package:intl/intl.dart';

import 'package:provider/provider.dart';

import '../../providers/patient_provider.dart';

import '../../utils/theme.dart';

import '../../widgets/section_card.dart';



class NotificationsScreen extends StatefulWidget {

  const NotificationsScreen({super.key});



  @override

  State<NotificationsScreen> createState() => _NotificationsScreenState();

}



class _NotificationsScreenState extends State<NotificationsScreen> {

  @override

  void initState() {

    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {

      context.read<PatientProvider>().loadNotifications();

    });

  }



  IconData _icon(String type) {

    switch (type) {

      case 'refill_update':

      case 'refill_reminder':

        return Icons.refresh;

      case 'payment':

        return Icons.payments;

      case 'appointment':

        return Icons.calendar_month;

      case 'medication_reminder':

        return Icons.medication;

      default:

        return Icons.notifications;

    }

  }



  @override

  Widget build(BuildContext context) {

    final provider = context.watch<PatientProvider>();

    final items = provider.notifications;



    return Scaffold(

      appBar: AppBar(

        title: const Text('Notifications'),

        actions: [

          if (provider.unreadNotifications > 0)

            TextButton(

              onPressed: () => provider.markAllNotificationsRead(),

              child: const Text('Mark all read'),

            ),

        ],

      ),

      body: provider.loading && items.isEmpty

          ? const Center(child: CircularProgressIndicator())

          : items.isEmpty

              ? const EmptyView(message: 'No notifications', icon: Icons.notifications_none)

              : RefreshIndicator(

                  onRefresh: () => provider.loadNotifications(),

                  child: ListView.separated(

                    padding: const EdgeInsets.all(16),

                    itemCount: items.length,

                    separatorBuilder: (_, __) => const SizedBox(height: 10),

                    itemBuilder: (_, i) {

                      final n = items[i];

                      return GestureDetector(

                        onTap: () {

                          if (!n.isRead) provider.markNotificationRead(n.id);

                        },

                        child: SectionCard(

                          child: Row(

                            crossAxisAlignment: CrossAxisAlignment.start,

                            children: [

                              Container(

                                padding: const EdgeInsets.all(8),

                                decoration: BoxDecoration(

                                  color: AppColors.primary.withOpacity(n.isRead ? 0.06 : 0.14),

                                  borderRadius: BorderRadius.circular(10),

                                ),

                                child: Icon(_icon(n.type), color: AppColors.primary, size: 20),

                              ),

                              const SizedBox(width: 12),

                              Expanded(

                                child: Column(

                                  crossAxisAlignment: CrossAxisAlignment.start,

                                  children: [

                                    Text(n.title,

                                        style: TextStyle(

                                            fontWeight: n.isRead ? FontWeight.w500 : FontWeight.w700)),

                                    const SizedBox(height: 2),

                                    Text(n.message,

                                        style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),

                                    if (n.createdAt != null) ...[

                                      const SizedBox(height: 4),

                                      Text(DateFormat.yMMMd().add_jm().format(n.createdAt!),

                                          style: const TextStyle(color: AppColors.textSecondary, fontSize: 11)),

                                    ],

                                  ],

                                ),

                              ),

                              if (!n.isRead)

                                Container(

                                  width: 8,

                                  height: 8,

                                  decoration: const BoxDecoration(color: AppColors.primary, shape: BoxShape.circle),

                                ),

                            ],

                          ),

                        ),

                      );

                    },

                  ),

                ),

    );

  }

}


