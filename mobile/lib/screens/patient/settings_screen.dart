import 'package:flutter/material.dart';

import 'package:provider/provider.dart';

import '../../providers/auth_provider.dart';

import '../../utils/constants.dart';

import '../../utils/theme.dart';

import '../../widgets/section_card.dart';



class SettingsScreen extends StatefulWidget {

  const SettingsScreen({super.key});



  @override

  State<SettingsScreen> createState() => _SettingsScreenState();

}



class _SettingsScreenState extends State<SettingsScreen> {

  String _language = 'en';

  bool _emailNotif = true;

  bool _pushNotif = true;

  bool _reminders = true;



  @override

  void initState() {

    super.initState();

    final user = context.read<AuthProvider>().user;

    _language = user?.language ?? 'en';

  }



  Future<void> _save() async {

    try {

      await context.read<AuthProvider>().updateProfile({

        'language': _language,

        'notificationSettings': {

          'email': _emailNotif,

          'push': _pushNotif,

          'medicationReminders': _reminders,

        },

      });

      if (mounted) {

        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Settings saved')));

      }

    } catch (e) {

      if (mounted) {

        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));

      }

    }

  }



  @override

  Widget build(BuildContext context) {

    final auth = context.watch<AuthProvider>();



    return Scaffold(

      appBar: AppBar(title: const Text('Settings')),

      body: ListView(

        padding: const EdgeInsets.all(16),

        children: [

          const Text('Preferences', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),

          const SizedBox(height: 12),

          SectionCard(

            child: Column(

              children: [

                ListTile(

                  contentPadding: EdgeInsets.zero,

                  title: const Text('Language'),

                  subtitle: const Text('App display language'),

                  trailing: DropdownButton<String>(

                    value: _language,

                    underline: const SizedBox.shrink(),

                    items: const [

                      DropdownMenuItem(value: 'en', child: Text('English')),

                      DropdownMenuItem(value: 'so', child: Text('Soomaali')),

                    ],

                    onChanged: (v) => setState(() => _language = v ?? 'en'),

                  ),

                ),

              ],

            ),

          ),

          const SizedBox(height: 20),

          const Text('Notifications', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),

          const SizedBox(height: 12),

          SectionCard(

            child: Column(

              children: [

                SwitchListTile(

                  contentPadding: EdgeInsets.zero,

                  title: const Text('Email notifications'),

                  value: _emailNotif,

                  activeColor: AppColors.primary,

                  onChanged: (v) => setState(() => _emailNotif = v),

                ),

                const Divider(),

                SwitchListTile(

                  contentPadding: EdgeInsets.zero,

                  title: const Text('Push notifications'),

                  value: _pushNotif,

                  activeColor: AppColors.primary,

                  onChanged: (v) => setState(() => _pushNotif = v),

                ),

                const Divider(),

                SwitchListTile(

                  contentPadding: EdgeInsets.zero,

                  title: const Text('Medication reminders'),

                  value: _reminders,

                  activeColor: AppColors.primary,

                  onChanged: (v) => setState(() => _reminders = v),

                ),

              ],

            ),

          ),

          const SizedBox(height: 24),

          SizedBox(

            width: double.infinity,

            child: ElevatedButton(

              onPressed: auth.loading ? null : _save,

              child: auth.loading

                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))

                  : const Text('Save settings'),

            ),

          ),

          const SizedBox(height: 16),

          SectionCard(

            child: ListTile(

              contentPadding: EdgeInsets.zero,

              leading: const Icon(Icons.edit, color: AppColors.primary),

              title: const Text('Edit profile'),

              trailing: const Icon(Icons.chevron_right),

              onTap: () => Navigator.pushNamed(context, AppRoutes.editProfile),

            ),

          ),

        ],

      ),

    );

  }

}


