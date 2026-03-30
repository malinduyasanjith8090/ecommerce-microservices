const express = require('express');
const cors = require('cors');
const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = 3003;

app.use(cors());
app.use(express.json());

// ====================== SWAGGER CONFIG ======================
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Order API',
      version: '1.0.0',
      description: 'Order Microservice for E-Commerce MVP',
    },
    servers: [{ url: `http://localhost:${PORT}` }],
  },
  apis: ['./server.js'],
};

const swaggerSpec = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ====================== IN-MEMORY DATA ======================
let orders = [
  { 
    id: 1, 
    customerId: 1, 
    items: [{ productId: 1, qty: 1 }], 
    total: 120000, 
    status: 'Pending', 
    date: '2026-03-29T09:00:00.000Z' 
  },
  { 
    id: 2, 
    customerId: 1, 
    items: [{ productId: 2, qty: 2 }], 
    total: 90000, 
    status: 'Completed', 
    date: '2026-03-28T14:30:00.000Z' 
  }
];

// ====================== ALL ROUTES WITH SWAGGER DOCS ======================

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Get all orders
 *     responses:
 *       200:
 *         description: List of all orders
 */
app.get('/orders', (req, res) => res.json(orders));

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Get order by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order details
 *       404:
 *         description: Order not found
 */
app.get('/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  order ? res.json(order) : res.status(404).json({ error: 'Order not found' });
});

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Create a new order
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               customerId: { type: integer }
 *               items: { type: array, items: { type: object } }
 *               total: { type: number }
 *     responses:
 *       201:
 *         description: Order created
 */
app.post('/orders', (req, res) => {
  const newOrder = { id: Date.now(), ...req.body, status: 'Pending', date: new Date().toISOString() };
  orders.push(newOrder);
  res.status(201).json(newOrder);
});

/**
 * @swagger
 * /orders/{id}:
 *   put:
 *     summary: Update an order
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Updated order
 */
app.put('/orders/:id', (req, res) => {
  const index = orders.findIndex(o => o.id === parseInt(req.params.id));
  if (index !== -1) {
    orders[index] = { ...orders[index], ...req.body };
    res.json(orders[index]);
  } else res.status(404).json({ error: 'Order not found' });
});

/**
 * @swagger
 * /orders/{id}:
 *   delete:
 *     summary: Delete an order
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order deleted
 */
app.delete('/orders/:id', (req, res) => {
  orders = orders.filter(o => o.id !== parseInt(req.params.id));
  res.json({ message: 'Order deleted successfully' });
});

app.listen(PORT, () => {
  console.log(`✅ Order Service running on http://localhost:${PORT}`);
  console.log(`📄 Swagger: http://localhost:${PORT}/api-docs`);
});