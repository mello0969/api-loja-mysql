// Middleware de tratamento global de erros
const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let mensagem = err.message || 'Erro interno do servidor';

  // Chave estrangeira inválida (ex: categoria/cliente/produto que não existe)
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
    statusCode = 400;
    mensagem =
      'Referência inválida: verifique se o ID relacionado (categoria, cliente ou produto) realmente existe.';
  }

  // Campo único duplicado
  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 400;
    mensagem = 'Já existe um registro com esses dados.';
  }

  // Tentativa de excluir um registro que ainda é usado em outra tabela
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
    statusCode = 400;
    mensagem = 'Não é possível excluir: este registro está sendo usado em outro cadastro.';
  }

  // Coluna/valor com formato incompatível
  if (err.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD' || err.code === 'ER_BAD_NULL_ERROR') {
    statusCode = 400;
    mensagem = 'Dados inválidos ou incompletos enviados na requisição.';
  }

  res.status(statusCode).json({ sucesso: false, mensagem });
};

module.exports = errorHandler;
