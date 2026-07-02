const pedidoModel = require('../models/pedidoModel');

// @route GET /api/pedidos
const listar = async (req, res, next) => {
  try {
    const pedidos = await pedidoModel.listar();
    res.status(200).json({ sucesso: true, total: pedidos.length, pedidos });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/pedidos/:id
const buscar = async (req, res, next) => {
  try {
    const pedido = await pedidoModel.buscarPorId(req.params.id);
    if (!pedido) {
      return res.status(404).json({ sucesso: false, mensagem: 'Pedido não encontrado.' });
    }
    res.status(200).json({ sucesso: true, pedido });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/pedidos
// Corpo esperado:
// { "data": "2026-07-02", "clientes_id_cliente": 1,
//   "itens": [ { "id_produto": 1, "quantidade": 2, "valor": 1259 } ] }
const criar = async (req, res, next) => {
  try {
    const { data, clientes_id_cliente, itens } = req.body;

    if (!data || !clientes_id_cliente || !Array.isArray(itens) || itens.length === 0) {
      return res.status(400).json({
        sucesso: false,
        mensagem:
          'Informe data, clientes_id_cliente e ao menos um item (itens: [{ id_produto, quantidade, valor }]).',
      });
    }

    const idPedido = await pedidoModel.criar({ data, clientes_id_cliente, itens });
    const pedido = await pedidoModel.buscarPorId(idPedido);

    res.status(201).json({ sucesso: true, mensagem: 'Pedido criado com sucesso!', pedido });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/pedidos/:id
const atualizar = async (req, res, next) => {
  try {
    const existente = await pedidoModel.buscarPorId(req.params.id);
    if (!existente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Pedido não encontrado.' });
    }

    const { data, clientes_id_cliente, itens } = req.body;
    if (!data || !clientes_id_cliente) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Informe data e clientes_id_cliente.',
      });
    }

    await pedidoModel.atualizar(req.params.id, { data, clientes_id_cliente, itens });
    const pedido = await pedidoModel.buscarPorId(req.params.id);

    res.status(200).json({ sucesso: true, mensagem: 'Pedido atualizado com sucesso!', pedido });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/pedidos/:id
const remover = async (req, res, next) => {
  try {
    const existente = await pedidoModel.buscarPorId(req.params.id);
    if (!existente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Pedido não encontrado.' });
    }
    await pedidoModel.remover(req.params.id);
    res.status(200).json({ sucesso: true, mensagem: 'Pedido removido com sucesso.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listar, buscar, criar, atualizar, remover };
