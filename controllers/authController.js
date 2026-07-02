const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const usuarioModel = require('../models/usuarioModel');

const gerarToken = (usuario) => {
  return jwt.sign(
    { id: usuario.id_usuario, nick: usuario.nick },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

// A base "loja" fornecida pelo professor já guarda a senha do usuário
// "candido" com hash MD5 (padrão legado). Para os usuários novos que forem
// registrados por aqui, usamos bcrypt (mais seguro). Esta função detecta
// automaticamente qual dos dois formatos está salvo e compara corretamente.
const senhaConfere = async (senhaDigitada, hashSalvo) => {
  const pareceBcrypt = /^\$2[aby]\$/.test(hashSalvo);
  if (pareceBcrypt) {
    return bcrypt.compare(senhaDigitada, hashSalvo);
  }
  const md5 = crypto.createHash('md5').update(senhaDigitada).digest('hex');
  return md5 === hashSalvo;
};

// @desc    Login do usuário (verifica credenciais direto no MySQL)
// @route   POST /api/auth/login
// @access  Público
const login = async (req, res, next) => {
  try {
    const { nick, senha } = req.body;

    if (!nick || !senha) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Informe nick e senha.',
      });
    }

    const usuario = await usuarioModel.buscarPorNick(nick);
    if (!usuario) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Nick ou senha incorretos.',
      });
    }

    const ok = await senhaConfere(senha, usuario.senha);
    if (!ok) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Nick ou senha incorretos.',
      });
    }

    const token = gerarToken(usuario);

    res.status(200).json({
      sucesso: true,
      mensagem: 'Login realizado com sucesso!',
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        nick: usuario.nick,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cria um novo usuário na tabela `usuarios`
// @route   POST /api/auth/registro
// @access  Público
const registro = async (req, res, next) => {
  try {
    const { nome, nick, senha } = req.body;

    if (!nome || !nick || !senha) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Informe nome, nick e senha.',
      });
    }

    const existente = await usuarioModel.buscarPorNick(nick);
    if (existente) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Este nick já está em uso.',
      });
    }

    const hash = await bcrypt.hash(senha, 10);
    const usuario = await usuarioModel.criar({ nome, nick, senha: hash });
    const token = gerarToken(usuario);

    res.status(201).json({
      sucesso: true,
      mensagem: 'Usuário criado com sucesso!',
      token,
      usuario,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, registro };
