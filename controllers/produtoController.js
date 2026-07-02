const produtoModel = require('../models/produtoModel');

const validarCampos = ({ nome, valor, estoque, categorias_id_categoria }) => {
  if (!nome || !nome.trim()) return 'O nome do produto é obrigatório.';
  if (valor === undefined || Number(valor) < 0) return 'Informe um valor válido (maior ou igual a 0).';
  if (estoque === undefined || Number(estoque) < 0) return 'Informe um estoque válido (maior ou igual a 0).';
  if (!categorias_id_categoria) return 'Informe a categoria do produto (categorias_id_categoria).';
  return null;
};

// @route GET /api/produtos
const listar = async (req, res, next) => {
  try {
    const produtos = await produtoModel.listar();
    res.status(200).json({ sucesso: true, total: produtos.length, produtos });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/produtos/:id
const buscar = async (req, res, next) => {
  try {
    const produto = await produtoModel.buscarPorId(req.params.id);
    if (!produto) {
      return res.status(404).json({ sucesso: false, mensagem: 'Produto não encontrado.' });
    }
    res.status(200).json({ sucesso: true, produto });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/produtos
const criar = async (req, res, next) => {
  try {
    const erro = validarCampos(req.body);
    if (erro) {
      return res.status(400).json({ sucesso: false, mensagem: erro });
    }
    const produto = await produtoModel.criar(req.body);
    res.status(201).json({ sucesso: true, mensagem: 'Produto criado com sucesso!', produto });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/produtos/:id
const atualizar = async (req, res, next) => {
  try {
    const existente = await produtoModel.buscarPorId(req.params.id);
    if (!existente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Produto não encontrado.' });
    }
    const erro = validarCampos(req.body);
    if (erro) {
      return res.status(400).json({ sucesso: false, mensagem: erro });
    }
    const produto = await produtoModel.atualizar(req.params.id, req.body);
    res.status(200).json({ sucesso: true, mensagem: 'Produto atualizado com sucesso!', produto });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/produtos/:id
const remover = async (req, res, next) => {
  try {
    const existente = await produtoModel.buscarPorId(req.params.id);
    if (!existente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Produto não encontrado.' });
    }
    await produtoModel.remover(req.params.id);
    res.status(200).json({ sucesso: true, mensagem: 'Produto removido com sucesso.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listar, buscar, criar, atualizar, remover };
