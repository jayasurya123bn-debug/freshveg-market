require('dotenv').config();
const express = require('express');
const cors = require('cors');
// Only initialize stripe if the key is present, otherwise warn
const stripeSecret = process.env.STRIPE_SECRET_KEY || 'sk_test_mock';
const stripe = require('stripe')(stripeSecret);
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Products Data
const products = [
  {
    id: '1',
    name: 'Fresh Tomatoes',
    price: 3.99,
    image: 'assets/tomato.png',
    description: 'Organic red tomatoes'
  },
  {
    id: '2',
    name: 'Crunchy Carrots',
    price: 2.49,
    image: 'assets/carrot.png',
    description: 'Fresh farm carrots'
  },
  {
    id: '3',
    name: 'Green Broccoli',
    price: 4.50,
    image: 'assets/broccoli.png',
    description: 'Crisp green broccoli'
  },
  {
    id: '4',
    name: 'Red Bell Pepper',
    price: 1.99,
    image: 'assets/bell_pepper.png',
    description: 'Sweet red bell peppers'
  }
];

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { items } = req.body;

    if (stripeSecret === 'sk_test_mock') {
        return res.status(400).json({ error: "Stripe Secret Key is not configured. Please add it to your .env file." });
    }

    const lineItems = items.map((item) => {
      const product = products.find(p => p.id === item.id);
      return {
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.name,
          },
          unit_amount: Math.round(product.price * 100), // Stripe expects cents
        },
        quantity: item.quantity,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: lineItems,
      success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}?success=true`,
      cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}?canceled=true`,
    });

    res.json({ url: session.url });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
