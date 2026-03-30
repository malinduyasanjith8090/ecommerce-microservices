const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ==================== API GATEWAY PROXIES ====================

app.use('/api/products', createProxyMiddleware({
  target: 'http://localhost:3001',
  changeOrigin: true,
  pathRewrite: (path, req) => '/products' + path.replace('/api/products', ''),
  on: {
    error: (err, req, res) => {
      res.status(502).json({ error: 'Product Service unavailable', detail: err.message });
    }
  }
}));

app.use('/api/customers', createProxyMiddleware({
  target: 'http://localhost:3002',
  changeOrigin: true,
  pathRewrite: (path, req) => '/customers' + path.replace('/api/customers', ''),
  on: {
    error: (err, req, res) => {
      res.status(502).json({ error: 'Customer Service unavailable', detail: err.message });
    }
  }
}));

app.use('/api/orders', createProxyMiddleware({
  target: 'http://localhost:3003',
  changeOrigin: true,
  pathRewrite: (path, req) => '/orders' + path.replace('/api/orders', ''),
  on: {
    error: (err, req, res) => {
      res.status(502).json({ error: 'Order Service unavailable', detail: err.message });
    }
  }
}));

app.use('/api/payments', createProxyMiddleware({
  target: 'http://localhost:3004',
  changeOrigin: true,
  pathRewrite: (path, req) => '/payments' + path.replace('/api/payments', ''),
  on: {
    error: (err, req, res) => {
      res.status(502).json({ error: 'Payment Service unavailable', detail: err.message });
    }
  }
}));

// ==================== HEALTH CHECK ====================

app.get('/', (req, res) => {
  res.json({
    message: '✅ API Gateway is running successfully!',
    services: {
      products:  'http://localhost:3000/api/products',
      customers: 'http://localhost:3000/api/customers',
      orders:    'http://localhost:3000/api/orders',
      payments:  'http://localhost:3000/api/payments'
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on http://localhost:${PORT}`);
  console.log('✅ Product  → http://localhost:3000/api/products');
  console.log('✅ Customer → http://localhost:3000/api/customers');
  console.log('✅ Order    → http://localhost:3000/api/orders');
  console.log('✅ Payment  → http://localhost:3000/api/payments');
});