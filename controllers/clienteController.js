const clienteModel = require('../models/clienteModel');

const STATUS_VALIDOS = ['bom', 'medio', 'ruim'];

const validarCampos = ({ nome, telefone, status }) => {
  if (!nome || !nome.trim()) return 'O nome do cliente é obrigatório.';
  if (!telefone || !telefone.trim()) return 'O telefone do cliente é obrigatório.';
  if (status && !STATUS_VALIDOS.includes(status)) {
    return `Status inválido. Use um dos valores: ${STATUS_VALIDOS.join(', ')}.`;
  }
  return null;
};

// @route GET /api/clientes
const listar = async (req, res, next) => {
  try {
    const clientes = await clienteModel.listar();
    res.status(200).json({ sucesso: true, total: clientes.length, clientes });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/clientes/:id
const buscar = async (req, res, next) => {
  try {
    const cliente = await clienteModel.buscarPorId(req.params.id);
    if (!cliente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Cliente não encontrado.' });
    }
    res.status(200).json({ sucesso: true, cliente });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/clientes
const criar = async (req, res, next) => {
  try {
    const erro = validarCampos(req.body);
    if (erro) {
      return res.status(400).json({ sucesso: false, mensagem: erro });
    }
    const cliente = await clienteModel.criar(req.body);
    res.status(201).json({ sucesso: true, mensagem: 'Cliente criado com sucesso!', cliente });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/clientes/:id
const atualizar = async (req, res, next) => {
  try {
    const existente = await clienteModel.buscarPorId(req.params.id);
    if (!existente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Cliente não encontrado.' });
    }
    const erro = validarCampos(req.body);
    if (erro) {
      return res.status(400).json({ sucesso: false, mensagem: erro });
    }
    const cliente = await clienteModel.atualizar(req.params.id, req.body);
    res.status(200).json({ sucesso: true, mensagem: 'Cliente atualizado com sucesso!', cliente });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/clientes/:id
const remover = async (req, res, next) => {
  try {
    const existente = await clienteModel.buscarPorId(req.params.id);
    if (!existente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Cliente não encontrado.' });
    }
    await clienteModel.remover(req.params.id);
    res.status(200).json({ sucesso: true, mensagem: 'Cliente removido com sucesso.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listar, buscar, criar, atualizar, remover };
