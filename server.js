require('dotenv').config();
const express = require('express');
const cors = require('cors');
// Only initialize stripe if the key is present, otherwise warn
const stripeSecret = process.env.STRIPE_SECRET_KEY || 'sk_test_mock';
const stripe = require('stripe')(stripeSecret);
const path = require('path');

const app = express();
const db = require('./db');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- API: Admin Auth ---
app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    if (password === (process.env.ADMIN_PASSWORD || 'admin123')) {
        res.json({ token: 'freshveg_auth_token_123' });
    } else {
        res.status(401).json({ error: 'Invalid password' });
    }
});

// --- API: Products ---
app.get('/api/products', (req, res) => {
    db.all('SELECT * FROM products', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/products', (req, res) => {
    const { name, price, image, description } = req.body;
    const id = Date.now().toString();
    db.run(
        'INSERT INTO products (id, name, price, image, description) VALUES (?, ?, ?, ?, ?)',
        [id, name, price, image || 'assets/tomato.png', description],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id, name, price, image, description });
        }
    );
});

app.delete('/api/products/:id', (req, res) => {
    db.run('DELETE FROM products WHERE id = ?', req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// --- API: Orders ---
app.post('/api/orders', (req, res) => {
    const { customer_name, items, total_price } = req.body;
    const id = Date.now().toString();
    const itemsJson = JSON.stringify(items);
    
    db.run(
        'INSERT INTO orders (id, customer_name, items_json, total_price) VALUES (?, ?, ?, ?)',
        [id, customer_name || 'Guest Mobile User', itemsJson, total_price],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id, status: 'pending' });
        }
    );
});

app.get('/api/orders', (req, res) => {
    db.all('SELECT * FROM orders ORDER BY created_at DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        // Parse the JSON string back to objects for the frontend
        const parsedRows = rows.map(r => ({ ...r, items: JSON.parse(r.items_json) }));
        res.json(parsedRows);
    });
});

// --- Stripe Checkout ---
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { items } = req.body;

    if (stripeSecret === 'sk_test_mock') {
        return res.status(400).json({ error: "Stripe Secret Key is not configured." });
    }

    db.all('SELECT * FROM products', [], async (err, products) => {
        if (err) return res.status(500).json({ error: err.message });

        const lineItems = items.map((item) => {
          const product = products.find(p => p.id === item.id);
          return {
            price_data: {
              currency: 'inr',
              product_data: { name: product ? product.name : 'Unknown Product' },
              unit_amount: Math.round((product ? product.price : 0) * 100),
            },
            quantity: item.quantity,
          };
        });

        // Save order to DB before sending to Stripe
        const orderId = Date.now().toString();
        const totalPrice = lineItems.reduce((acc, curr) => acc + (curr.price_data.unit_amount * curr.quantity / 100), 0);
        db.run('INSERT INTO orders (id, customer_name, items_json, total_price) VALUES (?, ?, ?, ?)', 
            [orderId, 'Web Checkout Guest', JSON.stringify(items), totalPrice]);

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          mode: 'payment',
          line_items: lineItems,
          success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}?success=true`,
          cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}?canceled=true`,
        });

        res.json({ url: session.url });
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
