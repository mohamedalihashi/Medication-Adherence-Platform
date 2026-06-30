import 'package:flutter/material.dart';

import 'package:provider/provider.dart';

import '../../providers/auth_provider.dart';

import '../../utils/constants.dart';

import '../../utils/theme.dart';

import '../../widgets/mid_care_widgets.dart';



class LoginScreen extends StatefulWidget {

  const LoginScreen({super.key});



  @override

  State<LoginScreen> createState() => _LoginScreenState();

}



class _LoginScreenState extends State<LoginScreen> {

  final _formKey = GlobalKey<FormState>();

  final _email = TextEditingController();

  final _password = TextEditingController();

  bool _obscure = true;



  @override

  void dispose() {

    _email.dispose();

    _password.dispose();

    super.dispose();

  }



  Future<void> _submit() async {

    if (!_formKey.currentState!.validate()) return;

    final auth = context.read<AuthProvider>();

    try {

      await auth.login(_email.text.trim(), _password.text);

      if (!mounted) return;

      Navigator.pushReplacementNamed(context, AppRoutes.home);

    } catch (e) {

      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(

        SnackBar(content: Text(e.toString()), backgroundColor: AppColors.danger),

      );

    }

  }



  @override

  Widget build(BuildContext context) {

    final loading = context.watch<AuthProvider>().loading;

    return Scaffold(

      backgroundColor: AppColors.background,

      body: SafeArea(

        child: SingleChildScrollView(

          padding: const EdgeInsets.all(24),

          child: Form(

            key: _formKey,

            child: Column(

              children: [

                const SizedBox(height: 32),

                const MidCareLogo(size: 48),

                const SizedBox(height: 8),

                Text('Nurturing your health journey', style: AppText.body('', color: AppColors.textSecondary)),

                const SizedBox(height: 32),

                MidCareCard(

                  padding: const EdgeInsets.all(24),

                  child: Column(

                    crossAxisAlignment: CrossAxisAlignment.stretch,

                    children: [

                      Text('Welcome Back', style: AppText.display('Welcome Back', size: 24)),

                      const SizedBox(height: 24),

                      Text('Email', style: AppText.body('', size: 13, color: AppColors.textSecondary)),

                      const SizedBox(height: 8),

                      TextFormField(

                        controller: _email,

                        keyboardType: TextInputType.emailAddress,

                        decoration: const InputDecoration(

                          hintText: 'you@example.com',

                          prefixIcon: Icon(Icons.smartphone_outlined, color: AppColors.textSecondary),

                        ),

                        validator: (v) => v == null || v.isEmpty ? 'Email is required' : null,

                      ),

                      const SizedBox(height: 16),

                      Row(

                        mainAxisAlignment: MainAxisAlignment.spaceBetween,

                        children: [

                          Text('Password', style: AppText.body('', size: 13, color: AppColors.textSecondary)),

                          Text('Forgot Password?', style: AppText.body('', size: 12, color: AppColors.textSecondary)),

                        ],

                      ),

                      const SizedBox(height: 8),

                      TextFormField(

                        controller: _password,

                        obscureText: _obscure,

                        decoration: InputDecoration(

                          hintText: '••••••••',

                          prefixIcon: const Icon(Icons.lock_outline, color: AppColors.textSecondary),

                          suffixIcon: IconButton(

                            icon: Icon(_obscure ? Icons.visibility_off_outlined : Icons.visibility_outlined),

                            onPressed: () => setState(() => _obscure = !_obscure),

                          ),

                        ),

                        validator: (v) => v == null || v.isEmpty ? 'Password is required' : null,

                      ),

                      const SizedBox(height: 24),

                      SizedBox(

                        width: double.infinity,

                        child: ElevatedButton(

                          onPressed: loading ? null : _submit,

                          child: loading

                              ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))

                              : const Row(

                                  mainAxisAlignment: MainAxisAlignment.center,

                                  children: [

                                    Text('Login'),

                                    SizedBox(width: 8),

                                    Icon(Icons.arrow_forward, size: 18),

                                  ],

                                ),

                        ),

                      ),

                    ],

                  ),

                ),

                const SizedBox(height: 24),

                RichText(

                  text: TextSpan(

                    style: AppText.body('', color: AppColors.textSecondary),

                    children: const [

                      TextSpan(text: "Don't have an account? "),

                      TextSpan(text: 'Contact Admin', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700)),

                    ],

                  ),

                ),

              ],

            ),

          ),

        ),

      ),

    );

  }

}


