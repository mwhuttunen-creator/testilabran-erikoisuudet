const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Initialize database
const db = new sqlite3.Database('inventory.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Create products table and populate with sample data
function initializeDatabase() {
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        quantity INTEGER NOT NULL DEFAULT 0,
        price REAL NOT NULL,
        category TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Error creating table:', err);
            return;
        }
        
        // Check if products already exist
        db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
            if (err) {
                console.error('Error checking products:', err);
                return;
            }
            
            // Only populate if empty
            if (row.count === 0) {
                populateSampleProducts();
            }
        });
    });
}

// Populate database with 20 sample products
function populateSampleProducts() {
    const sampleProducts = [
        { name: 'Laptop Computer', description: 'High-performance laptop for professionals', quantity: 15, price: 999.99, category: 'Electronics' },
        { name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', quantity: 50, price: 29.99, category: 'Electronics' },
        { name: 'Mechanical Keyboard', description: 'RGB mechanical gaming keyboard', quantity: 30, price: 89.99, category: 'Electronics' },
        { name: 'USB-C Cable', description: 'Fast charging USB-C cable', quantity: 100, price: 12.99, category: 'Accessories' },
        { name: 'Monitor 27"', description: '4K Ultra HD monitor', quantity: 20, price: 349.99, category: 'Electronics' },
        { name: 'Office Chair', description: 'Ergonomic office chair with lumbar support', quantity: 25, price: 199.99, category: 'Furniture' },
        { name: 'Desk Lamp', description: 'LED desk lamp with adjustable brightness', quantity: 40, price: 39.99, category: 'Furniture' },
        { name: 'Notebook Pack', description: 'Pack of 5 spiral notebooks', quantity: 80, price: 15.99, category: 'Stationery' },
        { name: 'Ballpoint Pens', description: 'Box of 50 blue ballpoint pens', quantity: 120, price: 8.99, category: 'Stationery' },
        { name: 'Wireless Headphones', description: 'Noise-cancelling wireless headphones', quantity: 35, price: 149.99, category: 'Electronics' },
        { name: 'External Hard Drive', description: '2TB portable external hard drive', quantity: 45, price: 79.99, category: 'Electronics' },
        { name: 'Desk Organizer', description: 'Multi-compartment desk organizer', quantity: 60, price: 24.99, category: 'Office Supplies' },
        { name: 'Webcam HD', description: '1080p HD webcam with microphone', quantity: 28, price: 69.99, category: 'Electronics' },
        { name: 'Standing Desk', description: 'Adjustable height standing desk', quantity: 10, price: 399.99, category: 'Furniture' },
        { name: 'Printer Paper', description: 'Ream of 500 sheets A4 paper', quantity: 150, price: 9.99, category: 'Stationery' },
        { name: 'Wireless Charger', description: 'Fast wireless charging pad', quantity: 55, price: 34.99, category: 'Accessories' },
        { name: 'HDMI Cable', description: '6ft 4K HDMI cable', quantity: 75, price: 14.99, category: 'Accessories' },
        { name: 'Backpack', description: 'Laptop backpack with USB port', quantity: 42, price: 49.99, category: 'Accessories' },
        { name: 'Coffee Maker', description: 'Programmable coffee maker', quantity: 18, price: 79.99, category: 'Appliances' },
        { name: 'Water Bottle', description: 'Insulated stainless steel water bottle', quantity: 90, price: 19.99, category: 'Accessories' }
    ];

    const stmt = db.prepare('INSERT INTO products (name, description, quantity, price, category) VALUES (?, ?, ?, ?, ?)');
    
    sampleProducts.forEach(product => {
        stmt.run(product.name, product.description, product.quantity, product.price, product.category);
    });
    
    stmt.finalize(() => {
        console.log('Sample products populated successfully');
    });
}

// API Routes

// Get all products
app.get('/api/products', (req, res) => {
    db.all('SELECT * FROM products ORDER BY name', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get single product
app.get('/api/products/:id', (req, res) => {
    db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }
        res.json(row);
    });
});

// Add new product
app.post('/api/products', (req, res) => {
    const { name, description, quantity, price, category } = req.body;
    
    if (!name || quantity === undefined || !price) {
        res.status(400).json({ error: 'Name, quantity, and price are required' });
        return;
    }
    
    if (quantity < 0 || !Number.isInteger(Number(quantity))) {
        res.status(400).json({ error: 'Quantity must be a non-negative integer' });
        return;
    }
    
    if (price <= 0 || isNaN(price)) {
        res.status(400).json({ error: 'Price must be a positive number' });
        return;
    }
    
    db.run(
        'INSERT INTO products (name, description, quantity, price, category) VALUES (?, ?, ?, ?, ?)',
        [name, description || '', quantity, price, category || 'Uncategorized'],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.status(201).json({ id: this.lastID, message: 'Product created successfully' });
        }
    );
});

// Update product
app.put('/api/products/:id', (req, res) => {
    const { name, description, quantity, price, category } = req.body;
    
    if (!name || quantity === undefined || !price) {
        res.status(400).json({ error: 'Name, quantity, and price are required' });
        return;
    }
    
    if (quantity < 0 || !Number.isInteger(Number(quantity))) {
        res.status(400).json({ error: 'Quantity must be a non-negative integer' });
        return;
    }
    
    if (price <= 0 || isNaN(price)) {
        res.status(400).json({ error: 'Price must be a positive number' });
        return;
    }
    
    db.run(
        'UPDATE products SET name = ?, description = ?, quantity = ?, price = ?, category = ? WHERE id = ?',
        [name, description, quantity, price, category, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            if (this.changes === 0) {
                res.status(404).json({ error: 'Product not found' });
                return;
            }
            res.json({ message: 'Product updated successfully' });
        }
    );
});

// Update product quantity only
app.patch('/api/products/:id/quantity', (req, res) => {
    const { quantity } = req.body;
    
    if (quantity === undefined) {
        res.status(400).json({ error: 'Quantity is required' });
        return;
    }
    
    if (quantity < 0 || !Number.isInteger(Number(quantity))) {
        res.status(400).json({ error: 'Quantity must be a non-negative integer' });
        return;
    }
    
    db.run(
        'UPDATE products SET quantity = ? WHERE id = ?',
        [quantity, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            if (this.changes === 0) {
                res.status(404).json({ error: 'Product not found' });
                return;
            }
            res.json({ message: 'Quantity updated successfully' });
        }
    );
});

// Delete product
app.delete('/api/products/:id', (req, res) => {
    db.run('DELETE FROM products WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }
        res.json({ message: 'Product deleted successfully' });
    });
});

// Serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        }
        console.log('\nDatabase connection closed');
        process.exit(0);
    });
});
