const express = require('express');
const router = express.Router();
const { chatWithAI } = require('../controllers/aiController');

// Ruta pública para consultar al asistente virtual de la tienda
router.post('/chat', chatWithAI);

module.exports = router;
