import 'package:flutter/material.dart';

import 'package:provider/provider.dart';

import '../../providers/patient_provider.dart';

import '../../utils/theme.dart';



class PaymentScreen extends StatefulWidget {

  final String? refillRequestId;

  final double amount;



  const PaymentScreen({super.key, this.refillRequestId, required this.amount});



  @override

  State<PaymentScreen> createState() => _PaymentScreenState();

}



class _PaymentScreenState extends State<PaymentScreen> {

  String _method = 'evc_plus';

  final _phone = TextEditingController();

  bool _processing = false;



  @override

  void dispose() {

    _phone.dispose();

    super.dispose();

  }



  Future<void> _pay() async {

    if (_phone.text.trim().isEmpty) {

      ScaffoldMessenger.of(context).showSnackBar(

        const SnackBar(content: Text('Enter your mobile money number')),

      );

      return;

    }

    setState(() => _processing = true);

    try {

      final payment = await context.read<PatientProvider>().pay(

            refillRequestId: widget.refillRequestId,

            amount: widget.amount,

            method: _method,

            phoneNumber: _phone.text.trim(),

          );

      if (!mounted) return;

      final ok = payment.status == 'completed';

      ScaffoldMessenger.of(context).showSnackBar(

        SnackBar(content: Text(ok ? 'Payment successful' : 'Payment failed')),

      );

      if (ok) Navigator.pop(context);

    } catch (e) {

      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));

    } finally {

      if (mounted) setState(() => _processing = false);

    }

  }



  @override

  Widget build(BuildContext context) {

    return Scaffold(

      backgroundColor: AppColors.paymentBg,

      appBar: AppBar(

        backgroundColor: AppColors.paymentBg,

        foregroundColor: Colors.white,

        leading: IconButton(

          icon: Container(

            padding: const EdgeInsets.all(8),

            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(8)),

            child: const Icon(Icons.arrow_back, color: Colors.black, size: 18),

          ),

          onPressed: () => Navigator.pop(context),

        ),

      ),

      body: SingleChildScrollView(

        padding: const EdgeInsets.all(24),

        child: Column(

          crossAxisAlignment: CrossAxisAlignment.stretch,

          children: [

            _methodCard('evc_plus', 'EVC Plus', 'Hormuud Telecom'),

            const SizedBox(height: 12),

            _methodCard('sahal', 'Sahal', 'Somtel'),

            const SizedBox(height: 32),

            Center(

              child: Container(

                width: 140,

                height: 140,

                decoration: BoxDecoration(

                  color: AppColors.accentPeach.withOpacity(0.4),

                  borderRadius: BorderRadius.circular(24),

                ),

                child: const Icon(Icons.monetization_on, size: 72, color: Color(0xFFD4A84B)),

              ),

            ),

            const SizedBox(height: 32),

            const Text('Mobile Number', style: TextStyle(color: Colors.white70, fontSize: 13)),

            const SizedBox(height: 8),

            TextField(

              controller: _phone,

              keyboardType: TextInputType.phone,

              style: const TextStyle(color: Colors.black),

              decoration: InputDecoration(

                hintText: '61 XXXXXXX',

                filled: true,

                fillColor: Colors.white,

                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),

              ),

            ),

            const SizedBox(height: 24),

            ElevatedButton(

              style: ElevatedButton.styleFrom(

                backgroundColor: Colors.white,

                foregroundColor: Colors.black,

                padding: const EdgeInsets.symmetric(vertical: 18),

                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),

              ),

              onPressed: _processing ? null : _pay,

              child: _processing

                  ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))

                  : Text('Pay \$${widget.amount.toStringAsFixed(2)} Now', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),

            ),

          ],

        ),

      ),

    );

  }



  Widget _methodCard(String value, String title, String subtitle) {

    final selected = _method == value;

    return GestureDetector(

      onTap: () => setState(() => _method = value),

      child: Container(

        padding: const EdgeInsets.all(16),

        decoration: BoxDecoration(

          borderRadius: BorderRadius.circular(16),

          border: Border.all(color: selected ? AppColors.accentMint : Colors.white24, width: selected ? 2 : 1),

          color: selected ? Colors.white.withOpacity(0.06) : Colors.transparent,

        ),

        child: Row(

          children: [

            Icon(Icons.account_balance_wallet, color: selected ? AppColors.accentMint : Colors.white54),

            const SizedBox(width: 14),

            Expanded(

              child: Column(

                crossAxisAlignment: CrossAxisAlignment.start,

                children: [

                  Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 16)),

                  Text(subtitle, style: const TextStyle(color: Colors.white54, fontSize: 12)),

                ],

              ),

            ),

            if (selected)

              Container(

                padding: const EdgeInsets.all(4),

                decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),

                child: const Icon(Icons.check, color: Colors.black, size: 14),

              ),

          ],

        ),

      ),

    );

  }

}


