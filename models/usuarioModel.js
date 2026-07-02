const { pool } = require('../config/database');

// Busca um usuário pelo nick (usado no login)
const buscarPorNick = async (nick) => {
  const [rows] = await pool.query(
    'SELECT id_usuario, nome, nick, senha FROM usuarios WHERE nick = ?',
    [nick]
  );
  return rows[0];
};

// Busca um usuário pelo ID (usado para validar o token)
const buscarPorId = async (id) => {
  const [rows] = await pool.query(
    'SELECT id_usuario, nome, nick FROM usuarios WHERE id_usuario = ?',
    [id]
  );
  return rows[0];
};

// Cria um novo usuário (usado na rota de registro)
const criar = async ({ nome, nick, senha }) => {
  const [result] = await pool.query(
    'INSERT INTO usuarios (nome, nick, senha) VALUES (?, ?, ?)',
    [nome, nick, senha]
  );
  return { id_usuario: result.insertId, nome, nick };
};

module.exports = { buscarPorNick, buscarPorId, criar };
