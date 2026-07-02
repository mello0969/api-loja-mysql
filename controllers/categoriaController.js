const categoriaModel = require('../models/categoriaModel');

// @route GET /api/categorias
const listar = async (req, res, next) => {
  try {
    const categorias = await categoriaModel.listar();
    res.status(200).json({ sucesso: true, total: categorias.length, categorias });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/categorias/:id
const buscar = async (req, res, next) => {
  try {
    const categoria = await categoriaModel.buscarPorId(req.params.id);
    if (!categoria) {
      return res.status(404).json({ sucesso: false, mensagem: 'Categoria não encontrada.' });
    }
    res.status(200).json({ sucesso: true, categoria });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/categorias
const criar = async (req, res, next) => {
  try {
    const { nome } = req.body;
    if (!nome || !nome.trim()) {
      return res.status(400).json({ sucesso: false, mensagem: 'O nome da categoria é obrigatório.' });
    }
    const categoria = await categoriaModel.criar(nome.trim());
    res.status(201).json({ sucesso: true, mensagem: 'Categoria criada com sucesso!', categoria });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/categorias/:id
const atualizar = async (req, res, next) => {
  try {
    const existente = await categoriaModel.buscarPorId(req.params.id);
    if (!existente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Categoria não encontrada.' });
    }
    const { nome } = req.body;
    if (!nome || !nome.trim()) {
      return res.status(400).json({ sucesso: false, mensagem: 'O nome da categoria é obrigatório.' });
    }
    const categoria = await categoriaModel.atualizar(req.params.id, nome.trim());
    res.status(200).json({ sucesso: true, mensagem: 'Categoria atualizada com sucesso!', categoria });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/categorias/:id
const remover = async (req, res, next) => {
  try {
    const existente = await categoriaModel.buscarPorId(req.params.id);
    if (!existente) {
      return res.status(404).json({ sucesso: false, mensagem: 'Categoria não encontrada.' });
    }
    await categoriaModel.remover(req.params.id);
    res.status(200).json({ sucesso: true, mensagem: 'Categoria removida com sucesso.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listar, buscar, criar, atualizar, remover };
