import 'package:flutter/material.dart';
import 'api_service.dart';
import 'models.dart';

void main() {
  runApp(const FreshVegApp());
}

class FreshVegApp extends StatelessWidget {
  const FreshVegApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FreshVeg Market',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.green),
        useMaterial3: true,
      ),
      home: const ProductListScreen(),
    );
  }
}

class ProductListScreen extends StatefulWidget {
  const ProductListScreen({super.key});

  @override
  State<ProductListScreen> createState() => _ProductListScreenState();
}

class _ProductListScreenState extends State<ProductListScreen> {
  final ApiService apiService = ApiService();
  late Future<List<Product>> futureProducts;
  List<OrderItem> cart = [];

  @override
  void initState() {
    super.initState();
    futureProducts = apiService.getProducts();
  }

  void addToCart(Product product) {
    setState(() {
      final existingIndex = cart.indexWhere((item) => item.product.id == product.id);
      if (existingIndex >= 0) {
        cart[existingIndex] = OrderItem(
          product: product, 
          quantity: cart[existingIndex].quantity + 1
        );
      } else {
        cart.add(OrderItem(product: product, quantity: 1));
      }
    });
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('${product.name} added to cart!')),
    );
  }

  Future<void> checkout() async {
    if (cart.isEmpty) return;
    try {
      await apiService.placeOrder("Mobile App User", cart);
      setState(() { cart.clear(); });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Order placed successfully! Check Admin Panel.')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('FreshVeg Market'),
        actions: [
          IconButton(
            icon: const Icon(Icons.shopping_cart),
            onPressed: () {
              // Show simple bottom sheet cart
              showModalBottomSheet(
                context: context,
                builder: (context) => ListView(
                  children: [
                    const Padding(
                      padding: EdgeInsets.all(16.0),
                      child: Text('Your Cart', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                    ),
                    ...cart.map((item) => ListTile(
                      title: Text(item.product.name),
                      subtitle: Text('Qty: ${item.quantity}'),
                      trailing: Text('\$${(item.product.price * item.quantity).toStringAsFixed(2)}'),
                    )),
                    Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: ElevatedButton(
                        onPressed: () {
                          Navigator.pop(context);
                          checkout();
                        },
                        child: const Text('Checkout Order'),
                      ),
                    )
                  ],
                ),
              );
            },
          )
        ],
      ),
      body: FutureBuilder<List<Product>>(
        future: futureProducts,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          } else if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('No products found.'));
          }

          return GridView.builder(
            padding: const EdgeInsets.all(8),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              childAspectRatio: 0.7,
              crossAxisSpacing: 8,
              mainAxisSpacing: 8,
            ),
            itemCount: snapshot.data!.length,
            itemBuilder: (context, index) {
              final product = snapshot.data![index];
              return Card(
                child: Column(
                  children: [
                    Expanded(child: Icon(Icons.image, size: 50, color: Colors.grey)), // Placeholder for image
                    Padding(
                      padding: const EdgeInsets.all(8.0),
                      child: Text(product.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                    ),
                    Text('\$${product.price.toStringAsFixed(2)}'),
                    ElevatedButton(
                      onPressed: () => addToCart(product),
                      child: const Text('Add'),
                    )
                  ],
                ),
              );
            },
          );
        },
      ),
    );
  }
}
