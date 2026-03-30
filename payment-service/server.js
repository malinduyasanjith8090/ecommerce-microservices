const express = require('express');
const cors = require('cors');
const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = 3004;

app.use(cors());
app.use(express.json());

// ====================== SWAGGER CONFIG ======================
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Payment API',
      version: '1.0.0',
      description: 'Payment Microservice for E-Commerce MVP',
    },
    servers: [{ url: `http://localhost:${PORT}` }],
  },
  apis: ['./server.js'],
};

const swaggerSpec = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ====================== IN-MEMORY DATA ======================
let payments = [
  { 
    id: 1, 
    orderId: 1, 
    amount: 120000, 
    paymentMethod: 'Card', 
    status: 'Success', 
    timestamp: '2026-03-29T09:05:00.000Z' 
  },
  { 
    id: 2, 
    orderId: 2, 
    amount: 90000, 
    paymentMethod: 'Online', 
    status: 'Success', 
    timestamp: '2026-03-28T14:35:00.000Z' 
  },
  { 
    id: 3, 
    orderId: 3, 
    amount: 45000, 
    paymentMethod: 'Card', 
    status: 'Success', 
    timestamp: '2026-03-29T10:15:00.000Z' 
  }
];

// ====================== ALL ROUTES WITH SWAGGER DOCS ======================

/**
 * @swagger
 * /payments:
 *   get:
 *     summary: Get all payments
 *     responses:
 *       200:
 *         description: List of all payments
 */
app.get('/payments', (req, res) => res.json(payments));

/**
 * @swagger
 * /payments/{id}:
 *   get:
 *     summary: Get payment by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment details
 *       404:
 *         description: Payment not found
 */
app.get('/payments/:id', (req, res) => {
  const payment = payments.find(p => p.id === parseInt(req.params.id));
  payment ? res.json(payment) : res.status(404).json({ error: 'Payment not found' });
});

/**
 * @swagger
 * /payments:
 *   post:
 *     summary: Process a new payment
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orderId: { type: integer }
 *               amount: { type: number }
 *               paymentMethod: { type: string, enum: ['Card', 'Cash', 'Online'] }
 *     responses:
 *       201:
 *         description: Payment successful
 */
app.post('/payments', (req, res) => {
  const newPayment = { id: Date.now(), ...req.body, status: 'Success', timestamp: new Date().toISOString() };
  payments.push(newPayment);
  res.status(201).json(newPayment);
});

/**
 * @swagger
 * /payments/{id}:
 *   put:
 *     summary: Update a payment
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Updated payment
 */
app.put('/payments/:id', (req, res) => {
  const index = payments.findIndex(p => p.id === parseInt(req.params.id));
  if (index !== -1) {
    payments[index] = { ...payments[index], ...req.body };
    res.json(payments[index]);
  } else res.status(404).json({ error: 'Payment not found' });
});

/**
 * @swagger
 * /payments/{id}:
 *   delete:
 *     summary: Delete a payment
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment deleted
 */
app.delete('/payments/:id', (req, res) => {
  payments = payments.filter(p => p.id !== parseInt(req.params.id));
  res.json({ message: 'Payment deleted successfully' });
});

app.listen(PORT, () => {
  console.log(`✅ Payment Service running on http://localhost:${PORT}`);
  console.log(`📄 Swagger: http://localhost:${PORT}/api-docs`);
});