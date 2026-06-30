class PrescriptionItem {
  final String medicationName;
  final String dosage;
  final String frequency;
  final String? duration;
  final String? instructions;

  PrescriptionItem({
    required this.medicationName,
    required this.dosage,
    required this.frequency,
    this.duration,
    this.instructions,
  });

  factory PrescriptionItem.fromJson(Map<String, dynamic> json) {
    return PrescriptionItem(
      medicationName: json['medicationName'] ?? '',
      dosage: json['dosage'] ?? '',
      frequency: json['frequency'] ?? '',
      duration: json['duration'],
      instructions: json['instructions'],
    );
  }
}

class Prescription {
  final String id;
  final String? diagnosis;
  final String status;
  final String verificationCode;
  final DateTime? issuedDate;
  final List<PrescriptionItem> items;
  final String doctorName;

  Prescription({
    required this.id,
    this.diagnosis,
    required this.status,
    required this.verificationCode,
    this.issuedDate,
    required this.items,
    this.doctorName = '',
  });

  factory Prescription.fromJson(Map<String, dynamic> json) {
    final doctorUser = json['doctor'] is Map ? json['doctor']['user'] : null;
    return Prescription(
      id: (json['_id'] ?? '').toString(),
      diagnosis: json['diagnosis'],
      status: json['status'] ?? 'active',
      verificationCode: json['verificationCode'] ?? '',
      issuedDate: json['issuedDate'] != null ? DateTime.tryParse(json['issuedDate']) : null,
      items: (json['items'] as List? ?? [])
          .map((e) => PrescriptionItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      doctorName: doctorUser != null ? 'Dr. ${doctorUser['firstName']} ${doctorUser['lastName']}' : '',
    );
  }
}
