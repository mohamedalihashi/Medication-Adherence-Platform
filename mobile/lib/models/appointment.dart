class Appointment {
  final String id;
  final DateTime? scheduledAt;
  final String? reason;
  final String status;
  final String mode;
  final String doctorName;

  Appointment({
    required this.id,
    this.scheduledAt,
    this.reason,
    required this.status,
    required this.mode,
    this.doctorName = '',
  });

  factory Appointment.fromJson(Map<String, dynamic> json) {
    final doctorUser = json['doctor'] is Map ? json['doctor']['user'] : null;
    return Appointment(
      id: (json['_id'] ?? '').toString(),
      scheduledAt: json['scheduledAt'] != null ? DateTime.tryParse(json['scheduledAt']) : null,
      reason: json['reason'],
      status: json['status'] ?? 'scheduled',
      mode: json['mode'] ?? 'in_person',
      doctorName: doctorUser != null ? 'Dr. ${doctorUser['firstName']} ${doctorUser['lastName']}' : '',
    );
  }
}
