const { pool } = require('../config/database');

const listar = async () => {
  const [rows] = await pool.query(
    `SELECT p.id_produto, p.nome, p.valor, p.estoque,
            p.categorias_id_categoria, c.nome AS categoria_nome
     FROM produtos p
     JOIN categorias c ON c.id_categoria = p.categorias_id_categoria
     ORDER BY p.id_produto`
  );
  return rows;
};

const buscarPorId = async (id) => {
  const [rows] = await pool.query(
    `SELECT p.id_produto, p.nome, p.valor, p.estoque,
            p.categorias_id_categoria, c.nome AS categoria_nome
     FROM produtos p
     JOIN categorias c ON c.id_categoria = p.categorias_id_categoria
     WHERE p.id_produto = ?`,
    [id]
  );
  return rows[0];
};

const criar = async ({ nome, valor, estoque, categorias_id_categoria }) => {
  const [result] = await pool.query(
    `INSERT INTO produtos (nome, valor, estoque, categorias_id_categoria)
     VALUES (?, ?, ?, ?)`,
    [nome, valor, estoque, categorias_id_categoria]
  );
  return buscarPorId(result.insertId);
};

const atualizar = async (id, { nome, valor, estoque, categorias_id_categoria }) => {
  await pool.query(
    `UPDATE produtos
     SET nome = ?, valor = ?, estoque = ?, categorias_id_categoria = ?
     WHERE id_produto = ?`,
    [nome, valor, estoque, categorias_id_categoria, id]
  );
  return buscarPorId(id);
};

const remover = async (id) => {
  const [result] = await pool.query(
    'DELETE FROM produtos WHERE id_produto = ?',
    [id]
  );
  return result.affectedRows > 0;
};

module.exports = { listar, buscarPorId, criar, atualizar, remover };
