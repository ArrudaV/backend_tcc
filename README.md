# DGIA - Sistema de Gestão de Contratos

Sistema completo de gestão de contratos com suporte a upload de arquivos PDF e imagens.

## Funcionalidades

### Para Funcionários
- ✅ Dashboard com estatísticas em tempo real
- ✅ Gestão completa de clientes (CRUD)
- ✅ Gestão completa de contratos (CRUD)
- ✅ Upload de arquivos PDF e imagens para contratos
- ✅ Relatórios e histórico de atividades
- ✅ Busca avançada em todas as seções

### Para Clientes
- ✅ Visualização dos próprios contratos
- ✅ Download de arquivos de contratos
- ✅ Interface simplificada e intuitiva

## Principais Melhorias Implementadas

### 1. Correção do Bug do Nome Undefined
- ✅ Corrigido o problema onde o nome do contrato aparecia como "undefined" na visualização do cliente
- ✅ Agora o nome do contrato é exibido corretamente

### 2. Remoção da Data de Criação
- ✅ Removido o campo obrigatório de data de vencimento
- ✅ Simplificação do processo de criação de contratos

### 3. Upload de Arquivos
- ✅ Suporte para upload de PDFs e imagens (JPG, PNG, GIF)
- ✅ Limite de tamanho: 10MB por arquivo
- ✅ Validação de tipos de arquivo
- ✅ Preview do arquivo selecionado
- ✅ Download direto dos arquivos pelos clientes

### 4. Data de Expiração de Contratos
- ✅ Campo opcional para definir data de expiração
- ✅ Apenas data (sem horas) para simplificar
- ✅ Exibição da data de expiração em todas as visualizações
- ✅ Contratos expirando nos relatórios (30 dias)

### 5. Redirecionamento Automático
- ✅ Login automático após cadastro de funcionário
- ✅ Redirecionamento direto para o dashboard
- ✅ Experiência mais fluida para novos usuários

## Tecnologias Utilizadas

- **Backend**: Node.js, Express, TypeScript
- **Banco de Dados**: MySQL com Prisma ORM
- **Frontend**: HTML, CSS, JavaScript vanilla
- **Upload de Arquivos**: Multer
- **Autenticação**: JWT

## Estrutura do Projeto

```
dgia/
├── src/                    # Código fonte TypeScript
│   ├── routes/            # Rotas da API
│   ├── middlewares/       # Middlewares (autenticação)
│   ├── services/          # Serviços (logger de atividades)
│   └── lib/              # Configurações (Prisma)
├── public/               # Frontend (HTML, CSS, JS)
├── uploads/              # Arquivos uploadados
├── prisma/              # Schema e migrações do banco
└── dist/                # Código compilado
```

## Instalação e Configuração

1. **Clone o repositório**
```bash
git clone <url-do-repositorio>
cd dgia
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure o banco de dados**
```bash
# Configure a variável DATABASE_URL no arquivo .env
# Exemplo: DATABASE_URL="mysql://usuario:senha@localhost:3306/dgia"

# Execute as migrações
npx prisma migrate dev
```

4. **Compile o projeto**
```bash
npm run build
```

5. **Inicie o servidor**
```bash
npm start
```

O sistema estará disponível em: `http://localhost:3000`

## Uso do Sistema

### Login como Funcionário
1. Acesse a interface web
2. Selecione "Funcionário" no tipo de usuário
3. Use as credenciais de um funcionário cadastrado
4. Após o login, será redirecionado automaticamente para o dashboard

### Cadastro de Funcionário
1. Acesse a interface web
2. Vá para a aba "Cadastro"
3. Preencha os dados (nome, email, senha forte)
4. Após o cadastro, será logado automaticamente e redirecionado para o dashboard

### Login como Cliente
1. Acesse a interface web
2. Selecione "Cliente" no tipo de usuário
3. Use as credenciais fornecidas pelo funcionário

### Criação de Contratos com Arquivos
1. Acesse a seção "Contratos" como funcionário
2. Clique em "Novo Contrato"
3. Preencha os dados básicos
4. Defina a data de expiração (opcional)
5. Selecione um arquivo PDF ou imagem
6. Salve o contrato

### Download de Arquivos (Clientes)
1. Faça login como cliente
2. Na lista de contratos, clique no link "📄 Baixar Contrato"
3. O arquivo será aberto em uma nova aba

## API Endpoints

### Autenticação
- `POST /auth/employee/login` - Login de funcionário
- `POST /auth/client/login` - Login de cliente
- `POST /auth/employee/register` - Cadastro de funcionário

### Contratos
- `GET /contracts` - Listar contratos (funcionários)
- `GET /contracts/my` - Listar contratos do cliente
- `POST /contracts` - Criar contrato
- `PUT /contracts/:id` - Atualizar contrato
- `DELETE /contracts/:id` - Excluir contrato

### Upload
- `POST /upload` - Upload de arquivo de contrato

### Relatórios
- `GET /reports/statistics` - Estatísticas gerais
- `GET /reports/activities` - Histórico de atividades

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="mysql://usuario:senha@localhost:3306/dgia"
JWT_SECRET="sua-chave-secreta-jwt"
PORT=3000
NODE_ENV=development
```

## Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## Licença

Este projeto está sob a licença MIT.
