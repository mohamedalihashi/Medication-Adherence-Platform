class RefillRequest {
  final String id;
  final String status;
  final int quantity;
  final double totalAmount;
  final bool isPaid;
  final String deliveryMethod;
  final String? medicationName;
  final DateTime? createdAt;

  RefillRequest({
    required this.id,
    required this.status,
    required this.quantity,
    required this.totalAmount,
    required this.isPaid,
    required this.deliveryMethod,
    this.medicationName,
    this.createdAt,
  });

  factory RefillRequest.fromJson(Map<String, dynamic> json) {
    return RefillRequest(
      id: (json['_id'] ?? '').toString(),
      status: json['status'] ?? 'pending',
      quantity: json['quantity'] ?? 1,
      totalAmount: (json['totalAmount'] ?? 0).toDouble(),
      isPaid: json['isPaid'] ?? false,
      deliveryMethod: json['deliveryMethod'] ?? 'pickup',
      medicationName: json['medication'] is Map ? json['medication']['name'] : null,
      createdAt: json['createdAt'] != null ? DateTime.tryParse(json['createdAt']) : null,
    );
  }
}
