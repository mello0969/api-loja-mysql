const express = require('express');
const router = express.Router();

// GET /api/status  e  GET /api/versao
// Rota pública, não exige autenticação — usada para monitoramento.
router.get(['/status', '/versao'], (req, res) => {
  res.status(200).json({
    versao: '2.0.0',
    status: 'online',
    banco: 'MySQL',
    dataHora: new Date().toISOString(),
  });
});

module.exports = router;
