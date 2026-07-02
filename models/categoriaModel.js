const { pool } = require('../config/database');

const listar = async () => {
  const [rows] = await pool.query(
    'SELECT id_categoria, nome FROM categorias ORDER BY id_categoria'
  );
  return rows;
};

const buscarPorId = async (id) => {
  const [rows] = await pool.query(
    'SELECT id_categoria, nome FROM categorias WHERE id_categoria = ?',
    [id]
  );
  return rows[0];
};

const criar = async (nome) => {
  const [result] = await pool.query(
    'INSERT INTO categorias (nome) VALUES (?)',
    [nome]
  );
  return buscarPorId(result.insertId);
};

const atualizar = async (id, nome) => {
  await pool.query(
    'UPDATE categorias SET nome = ? WHERE id_categoria = ?',
    [nome, id]
  );
  return buscarPorId(id);
};

const remover = async (id) => {
  const [result] = await pool.query(
    'DELETE FROM categorias WHERE id_categoria = ?',
    [id]
  );
  return result.affectedRows > 0;
};

module.exports = { listar, buscarPorId, criar, atualizar, remover };
