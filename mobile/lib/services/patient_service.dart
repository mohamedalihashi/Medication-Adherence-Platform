import '../models/prescription.dart';

import '../models/refill_request.dart';

import '../models/payment.dart';

import '../models/appointment.dart';

import '../models/medication.dart';

import '../models/app_notification.dart';

import '../models/dose_log.dart';

import 'api_service.dart';



/// Aggregates the patient-facing API calls used across the mobile app.

class PatientService {

  final ApiService _api = ApiService();



  Future<Map<String, dynamic>> dashboard() async {

    final res = await _api.get('/patients/me/dashboard');

    return res['data'] as Map<String, dynamic>;

  }



  Future<Map<String, dynamic>> patientProfile() async {

    final res = await _api.get('/patients/me/profile');

    return res['data'] as Map<String, dynamic>;

  }



  Future<Map<String, dynamic>> updatePatientProfile(Map<String, dynamic> body) async {

    final res = await _api.put('/patients/me/profile', body);

    return res['data'] as Map<String, dynamic>;

  }



  Future<DoseLog> updateDose(String id, String status) async {

    final res = await _api.patch('/patients/me/doses/$id', {'status': status});

    return DoseLog.fromJson(res['data']);

  }



  Future<List<Prescription>> prescriptions() async {

    final res = await _api.get('/prescriptions', query: {'limit': 50});

    return (res['data'] as List).map((e) => Prescription.fromJson(e)).toList();

  }



  Future<List<Medication>> medications({String? search}) async {

    final res = await _api.get('/medications', query: {'limit': 50, if (search != null) 'search': search});

    return (res['data'] as List).map((e) => Medication.fromJson(e)).toList();

  }



  Future<List<RefillRequest>> refills() async {

    final res = await _api.get('/refills', query: {'limit': 50});

    return (res['data'] as List).map((e) => RefillRequest.fromJson(e)).toList();

  }



  Future<RefillRequest> requestRefill({

    required String prescriptionId,

    String? medicationId,

    int quantity = 1,

    String deliveryMethod = 'pickup',

  }) async {

    final res = await _api.post('/refills', {

      'prescription': prescriptionId,

      if (medicationId != null) 'medication': medicationId,

      'quantity': quantity,

      'deliveryMethod': deliveryMethod,

    });

    return RefillRequest.fromJson(res['data']);

  }



  Future<void> cancelRefill(String id) => _api.patch('/refills/$id/cancel');



  Future<List<Payment>> payments() async {

    final res = await _api.get('/payments', query: {'limit': 50});

    return (res['data'] as List).map((e) => Payment.fromJson(e)).toList();

  }



  Future<Payment> pay({

    String? refillRequestId,

    required double amount,

    required String method,

    required String phoneNumber,

  }) async {

    final res = await _api.post('/payments', {

      if (refillRequestId != null) 'refillRequest': refillRequestId,

      'amount': amount,

      'method': method,

      'phoneNumber': phoneNumber,

    });

    return Payment.fromJson(res['data']);

  }



  Future<List<Appointment>> appointments() async {

    final res = await _api.get('/appointments', query: {'limit': 50});

    return (res['data'] as List).map((e) => Appointment.fromJson(e)).toList();

  }



  Future<Appointment> bookAppointment({

    required String doctorId,

    required DateTime scheduledAt,

    required String reason,

    String mode = 'in_person',

  }) async {

    final res = await _api.post('/appointments', {

      'doctor': doctorId,

      'scheduledAt': scheduledAt.toUtc().toIso8601String(),

      'reason': reason,

      'mode': mode,

    });

    return Appointment.fromJson(res['data']);

  }



  Future<void> cancelAppointment(String id) => _api.patch('/appointments/$id/cancel');



  Future<List<AppNotification>> notifications() async {

    final res = await _api.get('/notifications', query: {'limit': 50});

    return (res['data'] as List).map((e) => AppNotification.fromJson(e)).toList();

  }



  Future<void> markNotificationRead(String id) => _api.patch('/notifications/$id/read');



  Future<void> markAllNotificationsRead() => _api.patch('/notifications/read-all');

}


