import 'package:flutter/material.dart';

import 'package:intl/intl.dart';

import 'package:provider/provider.dart';

import '../../providers/auth_provider.dart';

import '../../providers/patient_provider.dart';

import '../../utils/constants.dart';

import '../../utils/theme.dart';

import '../../widgets/mid_care_widgets.dart';



class ProfileScreen extends StatefulWidget {

  final bool embedded;

  const ProfileScreen({super.key, this.embedded = false});



  @override

  State<ProfileScreen> createState() => _ProfileScreenState();

}



class _ProfileScreenState extends State<ProfileScreen> {

  @override

  void initState() {

    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {

      context.read<PatientProvider>().loadPatientProfile();

    });

  }



  @override

  Widget build(BuildContext context) {

    final auth = context.watch<AuthProvider>();

    final user = auth.user;

    final profile = context.watch<PatientProvider>().patientProfile;

    final allergies = (profile['allergies'] as List?)?.cast<String>() ?? [];

    final conditions = (profile['chronicConditions'] as List?)?.cast<String>() ?? [];

    final emergency = profile['emergencyContact'] as Map<String, dynamic>?;

    final doctor = profile['assignedDoctor'] as Map<String, dynamic>?;

    final doctorUser = doctor?['user'] as Map<String, dynamic>?;



    final body = RefreshIndicator(

      onRefresh: () => context.read<PatientProvider>().loadPatientProfile(),

      color: AppColors.primary,

      child: ListView(

        padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),

        children: [

          MidCareCard(

            child: Column(

              children: [

                Stack(

                  children: [

                    CircleAvatar(

                      radius: 48,

                      backgroundColor: AppColors.accentMintLight,

                      backgroundImage: user?.profileImage != null && user!.profileImage!.isNotEmpty

                          ? NetworkImage(user.profileImage!)

                          : null,

                      child: user?.profileImage == null || user!.profileImage!.isEmpty

                          ? Text(

                              '${user?.firstName.isNotEmpty == true ? user!.firstName[0] : ''}${user?.lastName.isNotEmpty == true ? user!.lastName[0] : ''}',

                              style: AppText.display('', size: 28, color: AppColors.primary),

                            )

                          : null,

                    ),

                    Positioned(

                      bottom: 0,

                      right: MediaQuery.of(context).size.width / 2 - 70,

                      child: Container(

                        padding: const EdgeInsets.all(6),

                        decoration: const BoxDecoration(color: AppColors.primary, shape: BoxShape.circle),

                        child: const Icon(Icons.edit, color: Colors.white, size: 14),

                      ),

                    ),

                  ],

                ),

                const SizedBox(height: 12),

                Text(user?.fullName ?? '', style: AppText.display(user?.fullName ?? '', size: 22)),

                const SizedBox(height: 8),

                Container(

                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),

                  decoration: BoxDecoration(

                    color: AppColors.accentMintLight,

                    borderRadius: BorderRadius.circular(20),

                  ),

                  child: Row(

                    mainAxisSize: MainAxisSize.min,

                    children: [

                      Container(width: 8, height: 8, decoration: const BoxDecoration(color: AppColors.primary, shape: BoxShape.circle)),

                      const SizedBox(width: 6),

                      const Text('Stable', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w600, fontSize: 12)),

                    ],

                  ),

                ),

              ],

            ),

          ),

          const SizedBox(height: 20),

          Text('Personal Info', style: AppText.title('Personal Info', size: 17)),

          const SizedBox(height: 12),

          Row(

            children: [

              Expanded(child: _infoTile('Date of Birth', _fmtDate(profile['dateOfBirth']))),

              const SizedBox(width: 10),

              Expanded(child: _infoTile('Gender', '${profile['gender'] ?? '—'}'.toString())),

            ],

          ),

          const SizedBox(height: 10),

          Row(

            children: [

              Expanded(child: _infoTile('Blood Type', '${profile['bloodGroup'] ?? '—'}')),

              const SizedBox(width: 10),

              Expanded(child: _infoTile('Language', user?.language == 'so' ? 'Soomaali' : 'English')),

            ],

          ),

          const SizedBox(height: 20),

          Text('Medical Summary', style: AppText.title('Medical Summary', size: 17)),

          const SizedBox(height: 12),

          MidCareCard(

            child: Column(

              crossAxisAlignment: CrossAxisAlignment.start,

              children: [

                Text('CHRONIC CONDITIONS', style: AppText.label('')),

                const SizedBox(height: 8),

                if (conditions.isEmpty)

                  Text('None recorded', style: AppText.body(''))

                else

                  Wrap(

                    spacing: 8,

                    runSpacing: 8,

                    children: conditions.map((c) => _tag(c, AppColors.accentPeach.withOpacity(0.5))).toList(),

                  ),

                const SizedBox(height: 16),

                Text('ALLERGIES', style: AppText.label('')),

                const SizedBox(height: 8),

                if (allergies.isEmpty)

                  Text('None recorded', style: AppText.body(''))

                else

                  Container(

                    width: double.infinity,

                    padding: const EdgeInsets.all(12),

                    decoration: BoxDecoration(

                      color: AppColors.danger.withOpacity(0.08),

                      borderRadius: BorderRadius.circular(12),

                    ),

                    child: Row(

                      children: [

                        const Icon(Icons.warning_amber, color: AppColors.danger, size: 18),

                        const SizedBox(width: 8),

                        Expanded(child: Text(allergies.join(', '), style: const TextStyle(fontWeight: FontWeight.w600))),

                      ],

                    ),

                  ),

              ],

            ),

          ),

          const SizedBox(height: 20),

          Text('Contact Details', style: AppText.title('Contact Details', size: 17)),

          const SizedBox(height: 12),

          MidCareCard(

            child: Column(

              children: [

                _contact(Icons.phone, user?.phoneNumber ?? '—'),

                const Divider(height: 20),

                _contact(Icons.email_outlined, user?.email ?? '—'),

                if (emergency != null) ...[

                  const Divider(height: 20),

                  Container(

                    width: double.infinity,

                    padding: const EdgeInsets.all(14),

                    decoration: BoxDecoration(

                      color: const Color(0xFFE8F0FA),

                      borderRadius: BorderRadius.circular(14),

                    ),

                    child: Column(

                      crossAxisAlignment: CrossAxisAlignment.start,

                      children: [

                        Text('Emergency Contact', style: AppText.label('')),

                        const SizedBox(height: 4),

                        Text('${emergency['name'] ?? ''} (${emergency['relationship'] ?? ''})',

                            style: const TextStyle(fontWeight: FontWeight.w600)),

                        Text('${emergency['phoneNumber'] ?? ''}', style: AppText.body('', size: 13)),

                      ],

                    ),

                  ),

                ],

              ],

            ),

          ),

          if (doctorUser != null) ...[

            const SizedBox(height: 20),

            Text('Care Team', style: AppText.title('Care Team', size: 17)),

            const SizedBox(height: 12),

            MidCareCard(

              child: Row(

                children: [

                  CircleAvatar(

                    backgroundColor: AppColors.accentMintLight,

                    child: Text('${doctorUser['firstName']?[0] ?? 'D'}', style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold)),

                  ),

                  const SizedBox(width: 14),

                  Expanded(

                    child: Column(

                      crossAxisAlignment: CrossAxisAlignment.start,

                      children: [

                        Text('Dr. ${doctorUser['firstName']} ${doctorUser['lastName']}',

                            style: const TextStyle(fontWeight: FontWeight.w600)),

                        Text('Primary Physician', style: AppText.body('', size: 12)),

                      ],

                    ),

                  ),

                  const Icon(Icons.chat_bubble_outline, color: AppColors.primary),

                ],

              ),

            ),

          ],

          const SizedBox(height: 20),

          MidCareCard(

            child: Column(

              children: [

                _navRow(Icons.person_outline, 'Edit Profile', () => Navigator.pushNamed(context, AppRoutes.editProfile)),

                const Divider(height: 20),

                _navRow(Icons.lock_outline, 'Change Password', () => Navigator.pushNamed(context, AppRoutes.editProfile)),

                const Divider(height: 20),

                _navRow(Icons.notifications_outlined, 'Notification Prefs', () => Navigator.pushNamed(context, AppRoutes.settings)),

              ],

            ),

          ),

          const SizedBox(height: 20),

          SizedBox(

            width: double.infinity,

            child: OutlinedButton(

              style: OutlinedButton.styleFrom(

                foregroundColor: AppColors.danger,

                side: BorderSide(color: AppColors.danger.withOpacity(0.4)),

                padding: const EdgeInsets.symmetric(vertical: 16),

                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),

              ),

              onPressed: () async {

                await auth.logout();

                if (context.mounted) Navigator.pushReplacementNamed(context, AppRoutes.login);

              },

              child: const Text('Sign Out', style: TextStyle(fontWeight: FontWeight.w600)),

            ),

          ),

        ],

      ),

    );



    if (widget.embedded) return body;

    return Scaffold(backgroundColor: AppColors.background, body: body);

  }



  String _fmtDate(dynamic v) {

    if (v == null) return '—';

    final d = DateTime.tryParse(v.toString());

    return d != null ? DateFormat.yMMMd().format(d) : '—';

  }



  Widget _infoTile(String label, String value) {

    return MidCareCard(

      padding: const EdgeInsets.all(14),

      child: Column(

        crossAxisAlignment: CrossAxisAlignment.start,

        children: [

          Text(label.toUpperCase(), style: AppText.label('')),

          const SizedBox(height: 4),

          Text(value, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),

        ],

      ),

    );

  }



  Widget _tag(String text, Color bg) {

    return Container(

      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),

      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(20)),

      child: Text(text, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w500)),

    );

  }



  Widget _contact(IconData icon, String value) {

    return Row(

      children: [

        Container(

          padding: const EdgeInsets.all(10),

          decoration: BoxDecoration(color: AppColors.primary.withOpacity(0.1), shape: BoxShape.circle),

          child: Icon(icon, color: AppColors.primary, size: 18),

        ),

        const SizedBox(width: 14),

        Text(value, style: const TextStyle(fontWeight: FontWeight.w500)),

      ],

    );

  }



  Widget _navRow(IconData icon, String label, VoidCallback onTap) {

    return InkWell(

      onTap: onTap,

      child: Row(

        children: [

          Icon(icon, color: AppColors.textSecondary),

          const SizedBox(width: 14),

          Expanded(child: Text(label, style: const TextStyle(fontWeight: FontWeight.w500))),

          const Icon(Icons.chevron_right, color: AppColors.textSecondary),

        ],

      ),

    );

  }

}


