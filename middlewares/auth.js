const jwt = require('jsonwebtoken');
const usuarioModel = require('../models/usuarioModel');

// Middleware que só deixa passar se, AO MESMO TEMPO:
//   1) houver um token JWT válido no header Authorization: Bearer <token>
//   2) o ID do usuário vier explicitamente informado na requisição
//      (header "x-user-id" OU campo "id_usuario" no corpo/body)
//      e esse ID bater com o ID que está dentro do próprio token.
// Se qualquer uma dessas condições falhar, a rota é bloqueada com 401/403.
const validarUsuario = async (req, res, next) => {
  try {
    // 1) Verifica se o token foi enviado
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Acesso negado. Token de usuário não informado.',
      });
    }

    const token = authHeader.split(' ')[1];

    // 2) Verifica se o token é válido e não expirou
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Token inválido ou expirado.',
      });
    }

    if (!decoded?.id) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Token não contém identificação de usuário válida.',
      });
    }

    // 3) Exige o ID do usuário explicitamente na requisição
    const idInformado = req.headers['x-user-id'] || req.body?.id_usuario;

    if (!idInformado) {
      return res.status(401).json({
        sucesso: false,
        mensagem:
          'ID do usuário não informado na requisição. Envie o cabeçalho "x-user-id".',
      });
    }

    // 4) O ID informado precisa bater com o ID que está dentro do token
    if (Number(idInformado) !== Number(decoded.id)) {
      return res.status(403).json({
        sucesso: false,
        mensagem: 'O ID de usuário informado não corresponde ao token autenticado.',
      });
    }

    // 5) Confirma que o usuário realmente existe na base MySQL
    const usuario = await usuarioModel.buscarPorId(decoded.id);
    if (!usuario) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Usuário não encontrado. Faça login novamente.',
      });
    }

    req.usuario = usuario; // fica disponível nos controllers
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { validarUsuario };
