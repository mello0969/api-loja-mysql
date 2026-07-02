const mysql = require('mysql2/promise');

// Pool de conexões com o MySQL (com suporte a Promises/async-await)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Testa a conexão assim que o servidor sobe.
// Se as credenciais do .env estiverem erradas, o servidor avisa e encerra.
const testarConexao = async () => {
  try {
    const conexao = await pool.getConnection();
    console.log(`✅ Conectado ao MySQL — banco "${process.env.DB_NAME}"`);
    conexao.release();
  } catch (error) {
    console.error('❌ Erro ao conectar no MySQL:', error.message);
    process.exit(1);
  }
};

module.exports = { pool, testarConexao };
