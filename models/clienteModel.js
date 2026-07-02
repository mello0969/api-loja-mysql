const { pool } = require('../config/database');

const listar = async () => {
  const [rows] = await pool.query(
    'SELECT id_cliente, nome, telefone, status FROM clientes ORDER BY id_cliente'
  );
  return rows;
};

const buscarPorId = async (id) => {
  const [rows] = await pool.query(
    'SELECT id_cliente, nome, telefone, status FROM clientes WHERE id_cliente = ?',
    [id]
  );
  return rows[0];
};

const criar = async ({ nome, telefone, status }) => {
  const [result] = await pool.query(
    'INSERT INTO clientes (nome, telefone, status) VALUES (?, ?, ?)',
    [nome, telefone, status || 'medio']
  );
  return buscarPorId(result.insertId);
};

const atualizar = async (id, { nome, telefone, status }) => {
  await pool.query(
    'UPDATE clientes SET nome = ?, telefone = ?, status = ? WHERE id_cliente = ?',
    [nome, telefone, status, id]
  );
  return buscarPorId(id);
};

const remover = async (id) => {
  const [result] = await pool.query(
    'DELETE FROM clientes WHERE id_cliente = ?',
    [id]
  );
  return result.affectedRows > 0;
};

module.exports = { listar, buscarPorId, criar, atualizar, remover };
