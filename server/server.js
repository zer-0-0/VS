import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'data', 'db.json');
const JWT_SECRET = 'aura-minimalist-secret-key-2026';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Helpers to Read and Write the Database
function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading DB file:', error);
    return { users: [], products: [], orders: [] };
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing DB file:', error);
  }
}

// Auto-hashing password function on boot
function hashPlainPasswords() {
  const db = readDB();
  let updated = false;
  db.users = db.users.map((user) => {
    // Check if the password is not yet hashed (bcrypt hash length is 60 and usually starts with $2)
    if (!user.password.startsWith('$2a$') && !user.password.startsWith('$2y$') && user.password.length < 30) {
      console.log(`Hashing password for user: ${user.email}`);
      const salt = bcrypt.genSaltSync(10);
      user.password = bcrypt.hashSync(user.password, salt);
      updated = true;
    }
    return user;
  });
  if (updated) {
    writeDB(db);
  }
}

hashPlainPasswords();

// Middleware: Authenticate Token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Authentication token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = decoded;
    next();
  });
}

// Middleware: Verify Admin Privilege
function requireAdmin(req, res, next) {
  authenticateToken(req, res, () => {
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Administrator privilege required' });
    }
    next();
  });
}

// --- AUTHENTICATION ROUTES ---

// POST /api/auth/register - Register a new user
app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Email, password, and name are required' });
  }

  const db = readDB();
  const userExists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (userExists) {
    return res.status(400).json({ message: 'User with this email already exists' });
  }

  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  const newUser = {
    id: 'usr_' + Date.now().toString(36),
    email: email.toLowerCase(),
    password: hashedPassword,
    name,
    isAdmin: false
  };

  db.users.push(newUser);
  writeDB(db);

  const token = jwt.sign({ id: newUser.id, email: newUser.email, name: newUser.name, isAdmin: newUser.isAdmin }, JWT_SECRET, { expiresIn: '24h' });
  res.status(201).json({
    token,
    user: { id: newUser.id, email: newUser.email, name: newUser.name, isAdmin: newUser.isAdmin }
  });
});

// POST /api/auth/login - Login a user
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: '24h' });
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin }
  });
});

// GET /api/auth/me - Get current user info from token
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    isAdmin: user.isAdmin
  });
});

// --- PRODUCT ROUTES ---

// GET /api/products - Get all products with filters, sorting, and search
app.get('/api/products', (req, res) => {
  const db = readDB();
  let result = [...db.products];

  const { category, search, sort, featured } = req.query;

  // Check if request is from an admin
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  let isAdmin = false;
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      isAdmin = !!decoded.isAdmin;
    } catch (e) {
      // Invalid or expired token
    }
  }

  // Regular shoppers only see active products (where active is not explicitly false)
  if (!isAdmin) {
    result = result.filter(p => p.active !== false);
  }

  // Filter by category
  if (category && category !== 'All') {
    result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  // Filter by search query
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  // Filter by featured
  if (featured === 'true') {
    result = result.filter(p => p.featured);
  }

  // Sort products
  if (sort) {
    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        // Simulation using alphabetical/numeric ID comparison
        result.sort((a, b) => b.id.localeCompare(a.id));
        break;
      default:
        break;
    }
  }

  res.json(result);
});

// POST /api/products - Add a new product (Admin only)
app.post('/api/products', requireAdmin, (req, res) => {
  const { name, price, description, category, image, stock, featured } = req.body;
  if (!name || price === undefined || !description || !category || !image || stock === undefined) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  const db = readDB();
  const newProduct = {
    id: 'prd_' + Date.now().toString(36),
    name,
    price: parseFloat(price),
    description,
    category,
    image,
    stock: parseInt(stock, 10),
    rating: 5.0, // Default rating for new items
    featured: !!featured,
    active: true // Defaults to active/on display
  };

  db.products.push(newProduct);
  writeDB(db);
  res.status(201).json(newProduct);
});

// PUT /api/products/:id - Update product (Admin only)
app.put('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { name, price, description, category, image, stock, featured, active } = req.body;

  const db = readDB();
  const index = db.products.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const updatedProduct = {
    ...db.products[index],
    name: name !== undefined ? name : db.products[index].name,
    price: price !== undefined ? parseFloat(price) : db.products[index].price,
    description: description !== undefined ? description : db.products[index].description,
    category: category !== undefined ? category : db.products[index].category,
    image: image !== undefined ? image : db.products[index].image,
    stock: stock !== undefined ? parseInt(stock, 10) : db.products[index].stock,
    featured: featured !== undefined ? !!featured : db.products[index].featured,
    active: active !== undefined ? !!active : (db.products[index].active !== undefined ? db.products[index].active : true)
  };

  db.products[index] = updatedProduct;
  writeDB(db);
  res.json(updatedProduct);
});

// DELETE /api/products/:id - Delete product (Admin only)
app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.products.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  db.products.splice(index, 1);
  writeDB(db);
  res.json({ message: 'Product successfully deleted' });
});

// --- ORDER ROUTES ---

// GET /api/orders - Get orders (Admin gets all, Customer gets their own)
app.get('/api/orders', authenticateToken, (req, res) => {
  const db = readDB();
  if (req.user.isAdmin) {
    res.json(db.orders);
  } else {
    const userOrders = db.orders.filter(o => o.userId === req.user.id);
    res.json(userOrders);
  }
});

// POST /api/orders - Create a new order
app.post('/api/orders', authenticateToken, (req, res) => {
  const { items, subtotal, shipping, total, shippingAddress } = req.body;

  if (!items || !items.length || !shippingAddress) {
    return res.status(400).json({ message: 'Order items and shipping address are required' });
  }

  const db = readDB();

  // Validate stock levels before placing the order
  for (const item of items) {
    const product = db.products.find(p => p.id === item.productId);
    if (!product) {
      return res.status(404).json({ message: `Product ${item.name} not found` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({ message: `Insufficient stock for product: ${item.name}. Available: ${product.stock}` });
    }
  }

  // Deduct stock levels
  items.forEach(item => {
    const product = db.products.find(p => p.id === item.productId);
    product.stock -= item.quantity;
  });

  const newOrder = {
    id: 'ord_' + Date.now().toString(36),
    userId: req.user.id,
    userName: req.user.name,
    userEmail: req.user.email,
    items,
    subtotal: parseFloat(subtotal),
    shipping: parseFloat(shipping),
    total: parseFloat(total),
    status: 'Processing',
    shippingAddress,
    createdAt: new Date().toISOString()
  };

  db.orders.unshift(newOrder); // Add new orders to the beginning of the list
  writeDB(db);
  res.status(201).json(newOrder);
});

// PUT /api/orders/:id/status - Update order status (Admin only)
app.put('/api/orders/:id/status', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid order status' });
  }

  const db = readDB();
  const orderIndex = db.orders.findIndex(o => o.id === id);

  if (orderIndex === -1) {
    return res.status(404).json({ message: 'Order not found' });
  }

  // Put stock back if the order is cancelled
  const originalOrder = db.orders[orderIndex];
  if (status === 'Cancelled' && originalOrder.status !== 'Cancelled') {
    originalOrder.items.forEach(item => {
      const product = db.products.find(p => p.id === item.productId);
      if (product) {
        product.stock += item.quantity;
      }
    });
  }

  // If order was Cancelled and is now changed back, reduce stock again (with validation)
  if (originalOrder.status === 'Cancelled' && status !== 'Cancelled') {
    for (const item of originalOrder.items) {
      const product = db.products.find(p => p.id === item.productId);
      if (product && product.stock < item.quantity) {
        return res.status(400).json({ message: `Cannot reinstate order. Product ${item.name} is out of stock.` });
      }
    }
    originalOrder.items.forEach(item => {
      const product = db.products.find(p => p.id === item.productId);
      if (product) {
        product.stock -= item.quantity;
      }
    });
  }

  originalOrder.status = status;
  writeDB(db);
  res.json(originalOrder);
});

// --- ADMIN STATS ROUTE ---

// GET /api/admin/stats - Admin Dashboard Statistics
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const db = readDB();

  // 1. Total revenue (all except Cancelled orders)
  const nonCancelledOrders = db.orders.filter(o => o.status !== 'Cancelled');
  const totalRevenue = nonCancelledOrders.reduce((sum, o) => sum + o.total, 0);

  // 2. Orders count
  const totalOrders = db.orders.length;

  // 3. Products count
  const totalProducts = db.products.length;

  // 4. Low stock alerts (stock < 5)
  const lowStockProducts = db.products.filter(p => p.stock < 5).map(p => ({
    id: p.id,
    name: p.name,
    stock: p.stock
  }));

  // 5. Category sales counts
  const categorySales = {};
  nonCancelledOrders.forEach(order => {
    order.items.forEach(item => {
      const product = db.products.find(p => p.id === item.productId);
      const cat = product ? product.category : 'Unknown';
      categorySales[cat] = (categorySales[cat] || 0) + (item.price * item.quantity);
    });
  });

  // Convert category sales to clean list
  const categoryStats = Object.keys(categorySales).map(key => ({
    category: key,
    value: categorySales[key]
  }));

  // 6. Recent Activity list
  const recentActivity = db.orders.slice(0, 5).map(o => ({
    id: o.id,
    userName: o.userName,
    total: o.total,
    status: o.status,
    createdAt: o.createdAt
  }));

  // 7. Graph sales points (Simulate last 6 days or retrieve chronologically)
  // Let's group last 7 days of sales
  const salesHistory = {};
  const dayNameOptions = { weekday: 'short' };
  
  // Initialize last 7 days with 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString('en-US', dayNameOptions);
    salesHistory[dateStr] = 0;
  }

  // Populate days with order totals
  nonCancelledOrders.forEach(order => {
    const date = new Date(order.createdAt);
    const dateStr = date.toLocaleDateString('en-US', dayNameOptions);
    if (salesHistory[dateStr] !== undefined) {
      salesHistory[dateStr] += order.total;
    }
  });

  const chartData = Object.keys(salesHistory).map(key => ({
    day: key,
    amount: parseFloat(salesHistory[key].toFixed(2))
  }));

  res.json({
    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    totalOrders,
    totalProducts,
    lowStockAlerts: lowStockProducts,
    categoryStats,
    chartData,
    recentActivity
  });
});

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
