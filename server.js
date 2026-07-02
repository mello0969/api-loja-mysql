require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { testarConexao } = require('./config/database');
const apiRoutes = require('./routes/apiRoutes');
const authRoutes = require('./routes/authRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const produtosRoutes = require('./routes/produtosRoutes');
const clientesRoutes = require('./routes/clientesRoutes');
const pedidosRoutes = require('./routes/pedidosRoutes');
const errorHandler = require('./middlewares/errorHandler');

// Testa a conexão com o MySQL assim que o servidor sobe
testarConexao();

const app = express();

// ==============================================
// MIDDLEWARES DE SEGURANÇA
// ==============================================
app.use(helmet());
app.use(cors());
app.use(express.json());

// ==============================================
// ROTAS
// ==============================================

// Rota pública de metadados (GET /api/status ou /api/versao) — sem autenticação
app.use('/api', apiRoutes);

// Autenticação (login / registro) — pública
app.use('/api/auth', authRoutes);

// Módulos protegidos: exigem token JWT + id_usuario válidos (ver middlewares/auth.js)
app.use('/api/categorias', categoriaRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/pedidos', pedidosRoutes);

// Rota não encontrada (404)
app.use((req, res) => {
  res.status(404).json({
    sucesso: false,
    mensagem: `Rota ${req.originalUrl} não encontrada.`,
  });
});

// ==============================================
// HANDLER DE ERROS GLOBAL
// ==============================================
app.use(errorHandler);

// ==============================================
// INICIAR SERVIDOR
// ==============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
