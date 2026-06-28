import 'dart:convert';
import 'package:http/http.dart' as http;
import 'models.dart';

class ApiService {
  // Update this to your deployed Render URL once hosted, 
  // e.g., 'https://freshveg-market.onrender.com'
  // For local testing on Android emulator use 'http://10.0.2.2:3000'
  // For iOS simulator or local web use 'http://localhost:3000'
  static const String baseUrl = 'http://localhost:3000';

  Future<List<Product>> getProducts() async {
    final response = await http.get(Uri.parse('$baseUrl/api/products'));

    if (response.statusCode == 200) {
      List<dynamic> jsonList = json.decode(response.body);
      return jsonList.map((json) => Product.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load products');
    }
  }

  Future<void> placeOrder(String customerName, List<OrderItem> items) async {
    final double totalPrice = items.fold(0, (sum, item) => sum + (item.product.price * item.quantity));
    
    final response = await http.post(
      Uri.parse('$baseUrl/api/orders'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'customer_name': customerName,
        'items': items.map((i) => i.toJson()).toList(),
        'total_price': totalPrice,
      }),
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to place order');
    }
  }
}
