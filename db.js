const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'database.sqlite');
const dbExists = fs.existsSync(dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        if (!dbExists) {
            setupDatabase();
        }
    }
});

function setupDatabase() {
    db.serialize(() => {
        // Create Products Table
        db.run(`CREATE TABLE products (
            id TEXT PRIMARY KEY,
            name TEXT,
            price REAL,
            image TEXT,
            description TEXT
        )`);

        // Create Orders Table
        db.run(`CREATE TABLE orders (
            id TEXT PRIMARY KEY,
            customer_name TEXT,
            items_json TEXT,
            total_price REAL,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Seed initial products
        const insertProduct = db.prepare(`INSERT INTO products (id, name, price, image, description) VALUES (?, ?, ?, ?, ?)`);
        
        insertProduct.run('1', 'Fresh Tomatoes', 150.00, 'assets/tomato.png', 'Organic red tomatoes');
        insertProduct.run('2', 'Crunchy Carrots', 80.00, 'assets/carrot.png', 'Fresh farm carrots');
        insertProduct.run('3', 'Green Broccoli', 200.00, 'assets/broccoli.png', 'Crisp green broccoli');
        insertProduct.run('4', 'Red Bell Pepper', 60.00, 'assets/bell_pepper.png', 'Sweet red bell peppers');
        
        insertProduct.finalize();
        console.log('Database initialized with default products.');
    });
}

module.exports = db;
