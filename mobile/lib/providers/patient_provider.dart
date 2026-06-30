import 'package:flutter/foundation.dart';

import '../models/prescription.dart';

import '../models/refill_request.dart';

import '../models/payment.dart';

import '../models/appointment.dart';

import '../models/medication.dart';

import '../models/app_notification.dart';

import '../models/dose_log.dart';

import '../services/patient_service.dart';



class PatientProvider extends ChangeNotifier {

  final PatientService _service = PatientService();



  Map<String, dynamic> dashboard = {};

  Map<String, dynamic> patientProfile = {};

  List<Prescription> prescriptions = [];

  List<RefillRequest> refills = [];

  List<Payment> payments = [];

  List<Appointment> appointments = [];

  List<Medication> medications = [];

  List<AppNotification> notifications = [];



  bool loading = false;

  String? error;



  Map<String, dynamic> get stats => dashboard['stats'] as Map<String, dynamic>? ?? {};

  Map<String, dynamic> get charts => dashboard['charts'] as Map<String, dynamic>? ?? {};



  List<DoseLog> get todayDoses {

    final raw = dashboard['todayMedication'] as List? ?? [];

    return raw.map((e) => DoseLog.fromJson(Map<String, dynamic>.from(e as Map))).toList();

  }



  Future<void> _run(Future<void> Function() task) async {

    loading = true;

    error = null;

    notifyListeners();

    try {

      await task();

    } catch (e) {

      error = e.toString().replaceFirst('Exception: ', '');

    } finally {

      loading = false;

      notifyListeners();

    }

  }



  Future<void> loadDashboard() => _run(() async {

        dashboard = await _service.dashboard();

      });



  Future<void> loadPatientProfile() => _run(() async {

        patientProfile = await _service.patientProfile();

      });



  Future<void> loadPrescriptions() => _run(() async {

        prescriptions = await _service.prescriptions();

      });



  Future<void> loadRefills() => _run(() async {

        refills = await _service.refills();

      });



  Future<void> loadPayments() => _run(() async {

        payments = await _service.payments();

      });



  Future<void> loadAppointments() => _run(() async {

        appointments = await _service.appointments();

      });



  Future<void> loadMedications({String? search}) => _run(() async {

        medications = await _service.medications(search: search);

      });



  Future<void> loadNotifications() => _run(() async {

        notifications = await _service.notifications();

      });



  int get unreadNotifications => notifications.where((n) => !n.isRead).length;



  Future<void> markNotificationRead(String id) async {

    await _service.markNotificationRead(id);

    final idx = notifications.indexWhere((n) => n.id == id);

    if (idx >= 0) {

      notifications[idx] = AppNotification(

        id: notifications[idx].id,

        title: notifications[idx].title,

        message: notifications[idx].message,

        type: notifications[idx].type,

        isRead: true,

        createdAt: notifications[idx].createdAt,

      );

      notifyListeners();

    }

  }



  Future<void> markAllNotificationsRead() async {

    await _service.markAllNotificationsRead();

    notifications = notifications

        .map((n) => AppNotification(

              id: n.id,

              title: n.title,

              message: n.message,

              type: n.type,

              isRead: true,

              createdAt: n.createdAt,

            ))

        .toList();

    notifyListeners();

  }



  Future<void> updateDoseStatus(String doseId, String status) async {

    await _service.updateDose(doseId, status);

    await loadDashboard();

  }



  Future<void> requestRefill(String prescriptionId) async {

    await _service.requestRefill(prescriptionId: prescriptionId);

    await loadRefills();

  }



  Future<void> cancelRefill(String id) async {

    await _service.cancelRefill(id);

    await loadRefills();

  }



  Future<Payment> pay({

    String? refillRequestId,

    required double amount,

    required String method,

    required String phoneNumber,

  }) async {

    final payment = await _service.pay(

      refillRequestId: refillRequestId,

      amount: amount,

      method: method,

      phoneNumber: phoneNumber,

    );

    await loadPayments();

    return payment;

  }



  Future<void> bookAppointment({

    required String doctorId,

    required DateTime scheduledAt,

    required String reason,

    String mode = 'in_person',

  }) async {

    await _service.bookAppointment(

      doctorId: doctorId,

      scheduledAt: scheduledAt,

      reason: reason,

      mode: mode,

    );

    await loadAppointments();

    await loadDashboard();

  }



  Future<void> cancelAppointment(String id) async {

    await _service.cancelAppointment(id);

    await loadAppointments();

  }

}


