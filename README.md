# 🏢 Sistema de Gestão de Contratos (DGIA)

Sistema completo para gerenciamento de contratos com autenticação de funcionários e clientes, CRUD completo e relatórios detalhados.

## 🚀 Funcionalidades

- ✅ **Autenticação** de funcionários e clientes
- ✅ **CRUD completo** de clientes e contratos
- ✅ **Relatórios** e histórico de atividades
- ✅ **Interface web** responsiva
- ✅ **Validação** de senhas fortes
- ✅ **Logs automáticos** de todas as operações

## 🛠️ Tecnologias

- **Backend**: Node.js, Express.js, TypeScript
- **Database**: MySQL com Prisma ORM
- **Frontend**: HTML, CSS, JavaScript puro
- **Autenticação**: JWT + bcrypt
- **Validação**: Zod

## 📦 Instalação Local

### Pré-requisitos
- Node.js 18+
- MySQL 8.0+
- npm ou yarn

### Passos

1. **Clone o repositório**
```bash
git clone <seu-repositorio>
cd dgia
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure o banco de dados**
```bash
# Copie o arquivo de exemplo
cp env.example .env

# Edite o .env com suas credenciais do MySQL
DATABASE_URL="mysql://root:sua_senha@localhost:3306/dgia"
JWT_SECRET="sua-chave-secreta-aqui"
```

4. **Execute as migrações**
```bash
npx prisma migrate dev
```

5. **Inicie o servidor**
```bash
npm run dev
```

6. **Acesse a aplicação**
```
http://localhost:3000
```

## 🌐 Deploy na Internet

### Opção 1: Render (Recomendado)

1. **Crie uma conta** em [render.com](https://render.com)
2. **Conecte seu GitHub** e selecione o repositório
3. **Configure o serviço**:
   - **Name**: dgia-contracts
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`

4. **Configure as variáveis de ambiente**:
   ```
   DATABASE_URL=sua_url_do_banco
   JWT_SECRET=sua_chave_secreta
   NODE_ENV=production
   ```

5. **Deploy automático** a cada push no GitHub

### Opção 2: Railway

1. **Acesse** [railway.app](https://railway.app)
2. **Conecte GitHub** e selecione o projeto
3. **Adicione banco MySQL** no Railway
4. **Configure variáveis** de ambiente
5. **Deploy automático**

### Opção 3: Heroku

1. **Instale Heroku CLI**
2. **Crie app**: `heroku create dgia-contracts`
3. **Configure banco**: `heroku addons:create jawsdb:kitefin`
4. **Configure variáveis**:
   ```bash
   heroku config:set JWT_SECRET=sua_chave
   heroku config:set NODE_ENV=production
   ```
5. **Deploy**: `git push heroku main`

## 📊 Banco de Dados

### Opções para Produção

1. **PlanetScale** (MySQL serverless)
2. **Railway MySQL**
3. **AWS RDS**
4. **Google Cloud SQL**

### Configuração

```bash
# Aplicar migrações em produção
npm run db:migrate

# Reset do banco (cuidado!)
npx prisma migrate reset
```

## 🔧 Scripts Disponíveis

```bash
npm run dev          # Desenvolvimento
npm run build        # Build para produção
npm start           # Iniciar em produção
npm run db:migrate  # Aplicar migrações
```

## 📱 Uso da Aplicação

### Funcionário
1. **Cadastre-se** ou faça login
2. **Crie clientes** no sistema
3. **Crie contratos** vinculados aos clientes
4. **Visualize relatórios** de atividades

### Cliente
1. **Faça login** com credenciais fornecidas
2. **Visualize** seus contratos
3. **Acompanhe** status e atualizações

## 🔒 Segurança

- ✅ Senhas criptografadas com bcrypt
- ✅ JWT para autenticação
- ✅ Validação de entrada com Zod
- ✅ CORS configurado
- ✅ Logs de auditoria

## 📈 Monitoramento

- **Health Check**: `/health`
- **Logs**: Todas as atividades são registradas
- **Relatórios**: Dashboard completo de estatísticas

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'Adiciona nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença ISC.

## 🆘 Suporte

Para dúvidas ou problemas:
- Abra uma issue no GitHub
- Consulte a documentação do Prisma
- Verifique os logs da aplicação
