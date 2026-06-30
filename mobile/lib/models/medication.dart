class Medication {
  final String id;
  final String name;
  final String? genericName;
  final String? category;
  final String? strength;
  final double price;
  final String currency;
  final int stockQuantity;

  Medication({
    required this.id,
    required this.name,
    this.genericName,
    this.category,
    this.strength,
    required this.price,
    this.currency = 'USD',
    this.stockQuantity = 0,
  });

  factory Medication.fromJson(Map<String, dynamic> json) {
    return Medication(
      id: (json['_id'] ?? '').toString(),
      name: json['name'] ?? '',
      genericName: json['genericName'],
      category: json['category'],
      strength: json['strength'],
      price: (json['price'] ?? 0).toDouble(),
      currency: json['currency'] ?? 'USD',
      stockQuantity: json['stockQuantity'] ?? 0,
    );
  }
}
