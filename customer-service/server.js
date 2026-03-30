const express = require('express');
const cors = require('cors');
const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

// ====================== SWAGGER CONFIG ======================
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Customer API',
      version: '1.0.0',
      description: 'Customer Microservice for E-Commerce MVP',
    },
    servers: [{ url: `http://localhost:${PORT}` }],
  },
  apis: ['./server.js'],
};

const swaggerSpec = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ====================== IN-MEMORY DATA ======================
let customers = [
  { id: 1, name: 'Ben', email: 'ben@gmail.com', phone: '0771234567' },
  { id: 1, name: 'Ashley', email: 'ashley@gmail.com', phone: '0771234567' },
  { id: 1, name: 'Grace', email: 'grace@gmail.com', phone: '0771234567' }
];

// ====================== ROUTES WITH SWAGGER DOCS ======================
/**
 * @swagger
 * /customers:
 *   get:
 *     summary: Get all customers
 *     responses:
 *       200:
 *         description: List of all customers
 */
app.get('/customers', (req, res) => res.json(customers));

/**
 * @swagger
 * /customers/{id}:
 *   get:
 *     summary: Get customer by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Customer details
 *       404:
 *         description: Customer not found
 */
app.get('/customers/:id', (req, res) => {
  const customer = customers.find(c => c.id === parseInt(req.params.id));
  customer ? res.json(customer) : res.status(404).json({ error: 'Customer not found' });
});

/**
 * @swagger
 * /customers:
 *   post:
 *     summary: Create a new customer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               phone: { type: string }
 *     responses:
 *       201:
 *         description: Customer created
 */
app.post('/customers', (req, res) => {
  const newCustomer = { id: Date.now(), ...req.body };
  customers.push(newCustomer);
  res.status(201).json(newCustomer);
});

/**
 * @swagger
 * /customers/{id}:
 *   put:
 *     summary: Update a customer
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Updated customer
 */
app.put('/customers/:id', (req, res) => {
  const index = customers.findIndex(c => c.id === parseInt(req.params.id));
  if (index !== -1) {
    customers[index] = { ...customers[index], ...req.body };
    res.json(customers[index]);
  } else res.status(404).json({ error: 'Customer not found' });
});

/**
 * @swagger
 * /customers/{id}:
 *   delete:
 *     summary: Delete a customer
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Customer deleted
 */
app.delete('/customers/:id', (req, res) => {
  customers = customers.filter(c => c.id !== parseInt(req.params.id));
  res.json({ message: 'Customer deleted successfully' });
});

app.listen(PORT, () => {
  console.log(`✅ Customer Service running on http://localhost:${PORT}`);
  console.log(`📄 Swagger: http://localhost:${PORT}/api-docs`);
});