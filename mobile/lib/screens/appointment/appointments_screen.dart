import 'package:flutter/material.dart';

import 'package:intl/intl.dart';

import 'package:provider/provider.dart';

import '../../providers/patient_provider.dart';

import '../../utils/theme.dart';

import '../../widgets/section_card.dart';



class AppointmentsScreen extends StatefulWidget {

  const AppointmentsScreen({super.key});



  @override

  State<AppointmentsScreen> createState() => _AppointmentsScreenState();

}



class _AppointmentsScreenState extends State<AppointmentsScreen> {

  final _reason = TextEditingController();

  DateTime? _selectedDate;

  TimeOfDay? _selectedTime;

  String _mode = 'in_person';

  String? _doctorId;

  String _doctorName = '';



  @override

  void initState() {

    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) async {

      final provider = context.read<PatientProvider>();

      await provider.loadAppointments();

      await provider.loadPatientProfile();

      _loadDoctor();

    });

  }



  void _loadDoctor() {

    final profile = context.read<PatientProvider>().patientProfile;

    final doctor = profile['assignedDoctor'];

    if (doctor is Map) {

      _doctorId = (doctor['_id'] ?? doctor['id'])?.toString();

      final user = doctor['user'];

      if (user is Map) {

        _doctorName = 'Dr. ${user['firstName']} ${user['lastName']}';

      }

    }

    if (mounted) setState(() {});

  }



  @override

  void dispose() {

    _reason.dispose();

    super.dispose();

  }



  Future<void> _book() async {

    if (_doctorId == null) {

      ScaffoldMessenger.of(context).showSnackBar(

        const SnackBar(content: Text('No assigned doctor. Contact your administrator.')),

      );

      return;

    }

    if (_selectedDate == null || _selectedTime == null || _reason.text.trim().isEmpty) {

      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Fill all fields')));

      return;

    }

    final scheduled = DateTime(

      _selectedDate!.year,

      _selectedDate!.month,

      _selectedDate!.day,

      _selectedTime!.hour,

      _selectedTime!.minute,

    );

    final provider = context.read<PatientProvider>();

    await provider.bookAppointment(

      doctorId: _doctorId!,

      scheduledAt: scheduled,

      reason: _reason.text.trim(),

      mode: _mode,

    );

    if (mounted) {

      if (provider.error != null) {

        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(provider.error!)));

      } else {

        Navigator.pop(context);

        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Appointment booked')));

      }

    }

  }



  void _showBookSheet() {

    showModalBottomSheet(

      context: context,

      isScrollControlled: true,

      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),

      builder: (ctx) => Padding(

        padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom, left: 20, right: 20, top: 20),

        child: Column(

          mainAxisSize: MainAxisSize.min,

          crossAxisAlignment: CrossAxisAlignment.stretch,

          children: [

            const Text('Book Appointment', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),

            const SizedBox(height: 12),

            Text(_doctorName.isNotEmpty ? _doctorName : 'Assigned doctor required',

                style: const TextStyle(color: AppColors.textSecondary)),

            const SizedBox(height: 16),

            TextField(

              controller: _reason,

              decoration: const InputDecoration(labelText: 'Reason'),

              maxLines: 2,

            ),

            const SizedBox(height: 12),

            DropdownButtonFormField<String>(

              value: _mode,

              decoration: const InputDecoration(labelText: 'Mode'),

              items: const [

                DropdownMenuItem(value: 'in_person', child: Text('In person')),

                DropdownMenuItem(value: 'video_call', child: Text('Video call')),

                DropdownMenuItem(value: 'phone_call', child: Text('Phone call')),

              ],

              onChanged: (v) => setState(() => _mode = v ?? 'in_person'),

            ),

            const SizedBox(height: 12),

            Row(

              children: [

                Expanded(

                  child: OutlinedButton(

                    onPressed: () async {

                      final d = await showDatePicker(

                        context: context,

                        firstDate: DateTime.now(),

                        lastDate: DateTime.now().add(const Duration(days: 90)),

                        initialDate: DateTime.now(),

                      );

                      if (d != null) setState(() => _selectedDate = d);

                    },

                    child: Text(_selectedDate == null ? 'Pick date' : DateFormat.yMMMd().format(_selectedDate!)),

                  ),

                ),

                const SizedBox(width: 10),

                Expanded(

                  child: OutlinedButton(

                    onPressed: () async {

                      final t = await showTimePicker(context: context, initialTime: TimeOfDay.now());

                      if (t != null) setState(() => _selectedTime = t);

                    },

                    child: Text(_selectedTime == null ? 'Pick time' : _selectedTime!.format(context)),

                  ),

                ),

              ],

            ),

            const SizedBox(height: 20),

            ElevatedButton(onPressed: _book, child: const Text('Confirm booking')),

            const SizedBox(height: 20),

          ],

        ),

      ),

    );

  }



  @override

  Widget build(BuildContext context) {

    final provider = context.watch<PatientProvider>();

    final items = provider.appointments;



    return Scaffold(

      appBar: AppBar(

        title: const Text('Appointments'),

        actions: [

          IconButton(icon: const Icon(Icons.add), onPressed: _showBookSheet),

        ],

      ),

      body: provider.loading && items.isEmpty

          ? const Center(child: CircularProgressIndicator())

          : items.isEmpty

              ? const EmptyView(message: 'No appointments scheduled', icon: Icons.calendar_month)

              : RefreshIndicator(

                  onRefresh: () => provider.loadAppointments(),

                  child: ListView.separated(

                    padding: const EdgeInsets.all(16),

                    itemCount: items.length,

                    separatorBuilder: (_, __) => const SizedBox(height: 12),

                    itemBuilder: (_, i) {

                      final a = items[i];

                      final canCancel = a.status == 'scheduled' || a.status == 'confirmed';

                      return SectionCard(

                        child: Column(

                          crossAxisAlignment: CrossAxisAlignment.start,

                          children: [

                            Row(

                              mainAxisAlignment: MainAxisAlignment.spaceBetween,

                              children: [

                                Expanded(

                                  child: Text(a.doctorName.isNotEmpty ? a.doctorName : 'Appointment',

                                      style: const TextStyle(fontWeight: FontWeight.w600)),

                                ),

                                if (canCancel)

                                  TextButton(

                                    onPressed: () => provider.cancelAppointment(a.id),

                                    child: const Text('Cancel', style: TextStyle(color: AppColors.danger)),

                                  ),

                              ],

                            ),

                            const SizedBox(height: 6),

                            if (a.scheduledAt != null)

                              Row(

                                children: [

                                  const Icon(Icons.schedule, size: 16, color: AppColors.textSecondary),

                                  const SizedBox(width: 6),

                                  Text(DateFormat.yMMMd().add_jm().format(a.scheduledAt!),

                                      style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),

                                ],

                              ),

                            if (a.reason != null && a.reason!.isNotEmpty) ...[

                              const SizedBox(height: 4),

                              Text(a.reason!, style: const TextStyle(fontSize: 13)),

                            ],

                          ],

                        ),

                      );

                    },

                  ),

                ),

      floatingActionButton: FloatingActionButton.extended(

        onPressed: _showBookSheet,

        icon: const Icon(Icons.add),

        label: const Text('Book'),

      ),

    );

  }

}


