# API Loja — Migração NoSQL → MySQL

API REST da loja (categorias, produtos, clientes e pedidos), migrada de NoSQL
para MySQL, com autenticação JWT e proteção reforçada nas rotas de CRUD.

## 1. Estrutura do projeto

```
├── config/
│   └── database.js          # Pool de conexões MySQL (mysql2/promise)
├── controllers/
│   ├── authController.js    # Login e registro
│   ├── categoriaController.js
│   ├── produtoController.js
│   ├── clienteController.js
│   └── pedidoController.js
├── models/
│   ├── usuarioModel.js
│   ├── categoriaModel.js
│   ├── produtoModel.js
│   ├── clienteModel.js
│   └── pedidoModel.js       # pedidos + itens (tabela produtos_pedidos)
├── middlewares/
│   ├── auth.js               # Exige token válido + id_usuario confirmado
│   └── errorHandler.js       # Traduz erros do MySQL em respostas HTTP
├── routes/
│   ├── apiRoutes.js           # GET /api/status e /api/versao (público)
│   ├── authRoutes.js          # /api/auth/login e /api/auth/registro
│   ├── categoriaRoutes.js
│   ├── produtosRoutes.js
│   ├── clientesRoutes.js
│   └── pedidosRoutes.js
├── database/
│   └── loja.sql               # Script para importar no MySQL Workbench
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## 2. Passo a passo — MySQL Workbench

1. Abra o MySQL Workbench e conecte no seu servidor local.
2. Vá em **File → Open SQL Script** e abra o arquivo `database/loja.sql`
   (ou copie e cole o conteúdo dele numa aba de query nova).
3. Execute o script inteiro (ícone de raio ⚡ ou `Ctrl+Shift+Enter`).
   Isso vai:
   - Criar o banco `loja` (se não existir);
   - Criar as tabelas `categorias`, `clientes`, `endereco`, `pedidos`,
     `produtos`, `produtos_pedidos` e `usuarios`;
   - Popular todas elas com os dados de exemplo fornecidos.
4. **Sobre o login de teste:** a senha do usuário `candido` no dump original
   está salva como hash MD5, e não é possível saber a senha em texto puro a
   partir dele. Por isso o script já inclui um `UPDATE` no final que redefine
   essa senha para `123456`, só para permitir testar o login:
   - **nick:** `candido`
   - **senha:** `123456`

   Se preferir, você também pode criar um usuário novo direto pela API,
   usando a rota `POST /api/auth/registro` (veja a seção 5).

## 3. Passo a passo — VS Code / terminal

1. Extraia o `.zip` do projeto e abra a pasta no VS Code.
2. Copie `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
3. Abra o `.env` e ajuste `DB_USER` e `DB_PASSWORD` com o usuário/senha do
   **seu** MySQL local (o mesmo que você usa para logar no Workbench).
   Se o banco `loja` que você importou tiver outro nome, ajuste `DB_NAME`.
4. Instale as dependências:
   ```bash
   npm install
   ```
5. Rode o servidor em modo desenvolvimento (reinicia sozinho a cada alteração):
   ```bash
   npm run dev
   ```
   ou, sem hot-reload:
   ```bash
   npm start
   ```
6. Se tudo estiver certo, o terminal deve mostrar:
   ```
   🚀 Servidor rodando em http://localhost:3000
   ✅ Conectado ao MySQL — banco "loja"
   ```
   Se aparecer `❌ Erro ao conectar no MySQL`, confira usuário/senha/porta no `.env`.

## 4. Rota pública de status

Acesse no navegador ou no Postman (sem precisar de token):

```
GET http://localhost:3000/api/status
GET http://localhost:3000/api/versao
```

Resposta esperada:
```json
{ "versao": "2.0.0", "status": "online", "banco": "MySQL", "dataHora": "..." }
```

## 5. Autenticação

### Login
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{ "nick": "candido", "senha": "123456" }
```

Resposta:
```json
{
  "sucesso": true,
  "token": "eyJhbGciOi...",
  "usuario": { "id_usuario": 1, "nome": "Cândido Farias", "nick": "candido" }
}
```

Guarde o `token` e o `id_usuario` — você vai precisar dos dois em **todas** as
próximas requisições.

### Registro (opcional, cria um usuário novo)
```
POST http://localhost:3000/api/auth/registro
Content-Type: application/json

{ "nome": "Seu Nome", "nick": "seunick", "senha": "suasenha" }
```

## 6. Testando o CRUD protegido (categorias, produtos, clientes, pedidos)

Toda rota desses 4 módulos exige, ao mesmo tempo:

- **Header** `Authorization: Bearer <token>` (token válido, do login)
- **Header** `x-user-id: <id_usuario>` (o mesmo ID que veio no login)

Se faltar qualquer um dos dois → **401 Unauthorized**.
Se o `x-user-id` não bater com o ID de dentro do token → **403 Forbidden**.

Exemplo no Postman/curl — listar categorias:
```
GET http://localhost:3000/api/categorias
Authorization: Bearer eyJhbGciOi...
x-user-id: 1
```

Criar uma categoria:
```
POST http://localhost:3000/api/categorias
Authorization: Bearer eyJhbGciOi...
x-user-id: 1
Content-Type: application/json

{ "nome": "Periféricos" }
```

Os outros módulos seguem o mesmo padrão de rotas:

| Módulo     | Rotas                                                                 |
|------------|------------------------------------------------------------------------|
| Categorias | `GET/POST /api/categorias`, `GET/PUT/DELETE /api/categorias/:id`      |
| Produtos   | `GET/POST /api/produtos`, `GET/PUT/DELETE /api/produtos/:id`          |
| Clientes   | `GET/POST /api/clientes`, `GET/PUT/DELETE /api/clientes/:id`          |
| Pedidos    | `GET/POST /api/pedidos`, `GET/PUT/DELETE /api/pedidos/:id`            |

Corpo esperado para criar um **produto**:
```json
{ "nome": "Mouse Gamer RGB", "valor": 149.90, "estoque": 25, "categorias_id_categoria": 5 }
```

Corpo esperado para criar um **cliente**:
```json
{ "nome": "Fulano de Tal", "telefone": "51999998888", "status": "bom" }
```
(`status` aceita `bom`, `medio` ou `ruim`)

Corpo esperado para criar um **pedido** (com itens, tudo em uma transação):
```json
{
  "data": "2026-07-02",
  "clientes_id_cliente": 1,
  "itens": [
    { "id_produto": 1, "quantidade": 2, "valor": 1259 },
    { "id_produto": 6, "quantidade": 1, "valor": 736 }
  ]
}
```

## 7. Demonstrando o "bloqueio de invasão" para o professor

1. Tente `GET /api/categorias` **sem nenhum header** → deve voltar `401`.
2. Faça login, pegue o token, e tente `GET /api/categorias` só com o
   `Authorization`, sem o `x-user-id` → ainda `401`.
3. Envie um `x-user-id` diferente do seu (ex: `999`) → `403`.
4. Envie token + `x-user-id` corretos → `200`, dados aparecem normalmente.

## 8. Entrega

```bash
git init                      # se ainda não for um repositório git
git add .
git commit -m "Migração da API para MySQL com autenticação e CRUD protegido"
git branch -M main
git remote add origin <URL_DO_SEU_REPOSITORIO>
git push -u origin main
```

Envie o link do repositório para o professor, conforme pedido no enunciado.

## 9. Observações importantes

- **Nunca** suba o arquivo `.env` de verdade para o GitHub — ele já está no
  `.gitignore`. Suba apenas o `.env.example` (sem senhas reais).
- O projeto original (`API-Rest-main.zip`) que você me enviou tinha um
  arquivo `.env.example` com uma senha real de MongoDB Atlas e um JWT_SECRET
  reais, escritos diretamente no arquivo. Se esse repositório já foi enviado
  ao GitHub em algum momento, essa senha ficou exposta publicamente — vale a
  pena trocar a senha dessa conta assim que possível, por segurança.
- Todas as queries usam **prepared statements** (`?`), então estão protegidas
  contra SQL Injection.
- O projeto foi testado localmente (todas as rotas, o login, os 3 cenários
  de bloqueio de acesso e o CRUD completo dos 4 módulos) antes de ser
  entregue a você — o comportamento descrito acima é exatamente o que a API
  retornou nos testes.
