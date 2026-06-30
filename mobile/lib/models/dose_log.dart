class DoseLog {
  final String id;
  final String medicationName;
  final String? dosage;
  final DateTime? scheduledAt;
  final String status;
  final String? prescriptionId;
  final String? medicationId;

  DoseLog({
    required this.id,
    required this.medicationName,
    this.dosage,
    this.scheduledAt,
    required this.status,
    this.prescriptionId,
    this.medicationId,
  });

  factory DoseLog.fromJson(Map<String, dynamic> json) {
    return DoseLog(
      id: (json['_id'] ?? json['id'] ?? '').toString(),
      medicationName: json['medicationName'] ?? 'Medication',
      dosage: json['dosage'],
      scheduledAt: json['scheduledAt'] != null ? DateTime.tryParse(json['scheduledAt'].toString()) : null,
      status: json['status'] ?? 'pending',
      prescriptionId: json['prescription']?.toString(),
      medicationId: json['medication']?.toString(),
    );
  }
}
