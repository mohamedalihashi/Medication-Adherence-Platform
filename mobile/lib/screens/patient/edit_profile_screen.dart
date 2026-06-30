import 'package:flutter/material.dart';

import 'package:provider/provider.dart';

import '../../providers/auth_provider.dart';

import '../../utils/theme.dart';



class EditProfileScreen extends StatefulWidget {

  const EditProfileScreen({super.key});



  @override

  State<EditProfileScreen> createState() => _EditProfileScreenState();

}



class _EditProfileScreenState extends State<EditProfileScreen> {

  final _formKey = GlobalKey<FormState>();

  late final TextEditingController _firstName;

  late final TextEditingController _lastName;

  late final TextEditingController _phone;

  final _currentPw = TextEditingController();

  final _newPw = TextEditingController();

  bool _changePassword = false;



  @override

  void initState() {

    super.initState();

    final user = context.read<AuthProvider>().user;

    _firstName = TextEditingController(text: user?.firstName ?? '');

    _lastName = TextEditingController(text: user?.lastName ?? '');

    _phone = TextEditingController(text: user?.phoneNumber ?? '');

  }



  @override

  void dispose() {

    _firstName.dispose();

    _lastName.dispose();

    _phone.dispose();

    _currentPw.dispose();

    _newPw.dispose();

    super.dispose();

  }



  Future<void> _save() async {

    if (!_formKey.currentState!.validate()) return;

    final auth = context.read<AuthProvider>();

    try {

      await auth.updateProfile({

        'firstName': _firstName.text.trim(),

        'lastName': _lastName.text.trim(),

        'phoneNumber': _phone.text.trim(),

      });

      if (_changePassword && _newPw.text.isNotEmpty) {

        await auth.changePassword(_currentPw.text, _newPw.text);

      }

      if (mounted) {

        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Profile updated')));

        Navigator.pop(context);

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

      appBar: AppBar(title: const Text('Edit Profile')),

      body: Form(

        key: _formKey,

        child: ListView(

          padding: const EdgeInsets.all(16),

          children: [

            TextFormField(

              controller: _firstName,

              decoration: const InputDecoration(labelText: 'First name'),

              validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,

            ),

            const SizedBox(height: 14),

            TextFormField(

              controller: _lastName,

              decoration: const InputDecoration(labelText: 'Last name'),

              validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,

            ),

            const SizedBox(height: 14),

            TextFormField(

              controller: _phone,

              decoration: const InputDecoration(labelText: 'Phone number'),

              keyboardType: TextInputType.phone,

            ),

            const SizedBox(height: 24),

            SwitchListTile(

              contentPadding: EdgeInsets.zero,

              title: const Text('Change password'),

              value: _changePassword,

              activeColor: AppColors.primary,

              onChanged: (v) => setState(() => _changePassword = v),

            ),

            if (_changePassword) ...[

              const SizedBox(height: 8),

              TextFormField(

                controller: _currentPw,

                decoration: const InputDecoration(labelText: 'Current password'),

                obscureText: true,

              ),

              const SizedBox(height: 14),

              TextFormField(

                controller: _newPw,

                decoration: const InputDecoration(labelText: 'New password'),

                obscureText: true,

                validator: (v) => _changePassword && (v == null || v.length < 6) ? 'Min 6 characters' : null,

              ),

            ],

            const SizedBox(height: 28),

            ElevatedButton(

              onPressed: auth.loading ? null : _save,

              child: auth.loading

                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))

                  : const Text('Save changes'),

            ),

          ],

        ),

      ),

    );

  }

}


