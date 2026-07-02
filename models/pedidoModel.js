const { pool } = require('../config/database');

const listar = async () => {
  const [pedidos] = await pool.query(
    `SELECT p.id_pedido, p.data, p.clientes_id_cliente, c.nome AS cliente_nome
     FROM pedidos p
     JOIN clientes c ON c.id_cliente = p.clientes_id_cliente
     ORDER BY p.id_pedido`
  );
  return pedidos;
};

const buscarPorId = async (id) => {
  const [pedidoRows] = await pool.query(
    `SELECT p.id_pedido, p.data, p.clientes_id_cliente, c.nome AS cliente_nome
     FROM pedidos p
     JOIN clientes c ON c.id_cliente = p.clientes_id_cliente
     WHERE p.id_pedido = ?`,
    [id]
  );
  const pedido = pedidoRows[0];
  if (!pedido) return null;

  // Itens do pedido (tabela produtos_pedidos = "itens_pedido")
  const [itens] = await pool.query(
    `SELECT pp.produtos_id_produto AS id_produto, pr.nome AS produto_nome,
            pp.quantidade, pp.valor
     FROM produtos_pedidos pp
     JOIN produtos pr ON pr.id_produto = pp.produtos_id_produto
     WHERE pp.pedidos_id_pedido = ?`,
    [id]
  );

  return { ...pedido, itens };
};

// Cria o pedido e seus itens numa única transação
const criar = async ({ data, clientes_id_cliente, itens }) => {
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();

    const [result] = await conexao.query(
      'INSERT INTO pedidos (data, clientes_id_cliente) VALUES (?, ?)',
      [data, clientes_id_cliente]
    );
    const idPedido = result.insertId;

    for (const item of itens) {
      await conexao.query(
        `INSERT INTO produtos_pedidos (produtos_id_produto, pedidos_id_pedido, quantidade, valor)
         VALUES (?, ?, ?, ?)`,
        [item.id_produto, idPedido, item.quantidade, item.valor]
      );
    }

    await conexao.commit();
    return idPedido;
  } catch (error) {
    await conexao.rollback();
    throw error;
  } finally {
    conexao.release();
  }
};

// Atualiza o pedido; se "itens" vier no corpo, substitui os itens antigos pelos novos
const atualizar = async (id, { data, clientes_id_cliente, itens }) => {
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();

    await conexao.query(
      'UPDATE pedidos SET data = ?, clientes_id_cliente = ? WHERE id_pedido = ?',
      [data, clientes_id_cliente, id]
    );

    if (Array.isArray(itens)) {
      await conexao.query(
        'DELETE FROM produtos_pedidos WHERE pedidos_id_pedido = ?',
        [id]
      );
      for (const item of itens) {
        await conexao.query(
          `INSERT INTO produtos_pedidos (produtos_id_produto, pedidos_id_pedido, quantidade, valor)
           VALUES (?, ?, ?, ?)`,
          [item.id_produto, id, item.quantidade, item.valor]
        );
      }
    }

    await conexao.commit();
  } catch (error) {
    await conexao.rollback();
    throw error;
  } finally {
    conexao.release();
  }
};

const remover = async (id) => {
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    await conexao.query(
      'DELETE FROM produtos_pedidos WHERE pedidos_id_pedido = ?',
      [id]
    );
    const [result] = await conexao.query(
      'DELETE FROM pedidos WHERE id_pedido = ?',
      [id]
    );
    await conexao.commit();
    return result.affectedRows > 0;
  } catch (error) {
    await conexao.rollback();
    throw error;
  } finally {
    conexao.release();
  }
};

module.exports = { listar, buscarPorId, criar, atualizar, remover };
