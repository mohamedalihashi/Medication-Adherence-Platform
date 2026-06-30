class Payment {
  final String id;
  final String reference;
  final double amount;
  final String currency;
  final String method;
  final String status;
  final DateTime? createdAt;

  Payment({
    required this.id,
    required this.reference,
    required this.amount,
    required this.currency,
    required this.method,
    required this.status,
    this.createdAt,
  });

  factory Payment.fromJson(Map<String, dynamic> json) {
    return Payment(
      id: (json['_id'] ?? '').toString(),
      reference: json['reference'] ?? '',
      amount: (json['amount'] ?? 0).toDouble(),
      currency: json['currency'] ?? 'USD',
      method: json['method'] ?? '',
      status: json['status'] ?? 'pending',
      createdAt: json['createdAt'] != null ? DateTime.tryParse(json['createdAt']) : null,
    );
  }

  String get methodLabel => method == 'evc_plus' ? 'EVC Plus' : 'Sahal';
}
