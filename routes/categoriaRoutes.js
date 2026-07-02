const express = require('express');
const router = express.Router();
const controller = require('../controllers/categoriaController');
const { validarUsuario } = require('../middlewares/auth');

// TODAS as rotas de categorias exigem token válido + id_usuario informado
router.use(validarUsuario);

router.get('/', controller.listar);
router.get('/:id', controller.buscar);
router.post('/', controller.criar);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.remover);

module.exports = router;
