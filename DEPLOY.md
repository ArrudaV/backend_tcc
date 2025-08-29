# 🚀 Guia Completo de Deploy

Este guia te ajudará a hospedar sua aplicação DGIA na internet usando diferentes plataformas.

## 📋 Pré-requisitos

1. **Conta no GitHub** com o código da aplicação
2. **Conta na plataforma** escolhida (Render, Railway, etc.)
3. **Banco de dados MySQL** (pode ser incluído na plataforma)

## 🌐 Opção 1: Render (Mais Fácil)

### Passo a Passo

1. **Acesse** [render.com](https://render.com) e crie uma conta

2. **Conecte GitHub**
   - Clique em "New +"
   - Selecione "Web Service"
   - Conecte sua conta GitHub
   - Selecione o repositório `dgia`

3. **Configure o serviço**
   ```
   Name: dgia-contracts
   Environment: Node
   Region: Oregon (US West)
   Branch: main
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

4. **Configure variáveis de ambiente**
   ```
   NODE_ENV=production
   JWT_SECRET=sua_chave_super_secreta_aqui
   DATABASE_URL=sua_url_do_banco_mysql
   ```

5. **Clique em "Create Web Service"**

6. **Aguarde o deploy** (pode levar alguns minutos)

### Banco de Dados no Render

1. **Crie um banco MySQL**
   - Clique em "New +"
   - Selecione "PostgreSQL" (ou MySQL se disponível)
   - Configure o nome e região
   - Copie a URL de conexão

2. **Configure a variável DATABASE_URL**
   - Vá nas configurações do seu web service
   - Adicione a variável com a URL do banco

## 🌐 Opção 2: Railway

### Passo a Passo

1. **Acesse** [railway.app](https://railway.app)

2. **Conecte GitHub**
   - Clique em "Start a New Project"
   - Selecione "Deploy from GitHub repo"
   - Escolha o repositório `dgia`

3. **Configure o projeto**
   - Railway detectará automaticamente que é um projeto Node.js
   - O arquivo `railway.json` já está configurado

4. **Adicione banco MySQL**
   - Clique em "New"
   - Selecione "Database" → "MySQL"
   - Railway criará automaticamente a variável `DATABASE_URL`

5. **Configure variáveis**
   ```
   NODE_ENV=production
   JWT_SECRET=sua_chave_super_secreta_aqui
   ```

6. **Deploy automático**
   - A cada push no GitHub, o Railway fará deploy automático

## 🌐 Opção 3: Heroku

### Pré-requisitos
- Instalar [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli)

### Passo a Passo

1. **Login no Heroku**
   ```bash
   heroku login
   ```

2. **Crie o app**
   ```bash
   heroku create dgia-contracts
   ```

3. **Adicione banco MySQL**
   ```bash
   heroku addons:create jawsdb:kitefin
   ```

4. **Configure variáveis**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=sua_chave_super_secreta_aqui
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

## 🗄️ Opções de Banco de Dados

### 1. PlanetScale (Recomendado)
- **URL**: [planetscale.com](https://planetscale.com)
- **Vantagens**: MySQL serverless, gratuito, muito rápido
- **Configuração**: Crie conta, novo banco, copie URL

### 2. Railway MySQL
- **Vantagens**: Integrado com Railway, fácil configuração
- **Configuração**: Automática no Railway

### 3. Render PostgreSQL
- **Vantagens**: Integrado com Render
- **Configuração**: Automática no Render

### 4. AWS RDS
- **Vantagens**: Muito estável, escalável
- **Desvantagens**: Mais complexo, pago
- **Configuração**: Crie instância MySQL, configure segurança

## 🔧 Configuração do Banco

### 1. Aplicar Migrações
Após configurar o banco, aplique as migrações:

```bash
# Se usando Render/Railway, vá no terminal da plataforma
npx prisma migrate deploy

# Se usando Heroku
heroku run npx prisma migrate deploy
```

### 2. Verificar Conexão
Teste se o banco está funcionando:

```bash
# No terminal da plataforma
npx prisma db pull
```

## 🔒 Configurações de Segurança

### 1. JWT Secret
Gere uma chave forte:
```bash
# No terminal
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. CORS
Configure o CORS para seu domínio:
```
FRONTEND_URL=https://seu-dominio.com
```

### 3. Rate Limiting (Opcional)
Para maior segurança, adicione rate limiting:
```bash
npm install express-rate-limit
```

## 📊 Monitoramento

### 1. Health Check
Sua aplicação já tem um endpoint de health check:
```
GET /health
```

### 2. Logs
- **Render**: Dashboard → Logs
- **Railway**: Deployments → Logs
- **Heroku**: `heroku logs --tail`

### 3. Métricas
- **Render**: Dashboard com métricas automáticas
- **Railway**: Métricas no dashboard
- **Heroku**: `heroku addons:create papertrail`

## 🚨 Troubleshooting

### Erro: "Cannot connect to database"
1. Verifique se a `DATABASE_URL` está correta
2. Verifique se o banco está ativo
3. Teste a conexão: `npx prisma db pull`

### Erro: "Build failed"
1. Verifique se todas as dependências estão no `package.json`
2. Verifique se o `tsconfig.json` está correto
3. Teste localmente: `npm run build`

### Erro: "Application error"
1. Verifique os logs da aplicação
2. Verifique se todas as variáveis de ambiente estão configuradas
3. Teste localmente com as mesmas variáveis

## 🔄 Deploy Automático

### GitHub Actions (Opcional)
Crie `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Deploy to Render
      uses: johnbeynon/render-deploy-action@v1.0.0
      with:
        service-id: ${{ secrets.RENDER_SERVICE_ID }}
        api-key: ${{ secrets.RENDER_API_KEY }}
```

## 📱 Testando o Deploy

1. **Acesse a URL** fornecida pela plataforma
2. **Teste o health check**: `https://seu-app.com/health`
3. **Cadastre um funcionário**
4. **Teste todas as funcionalidades**

## 🎉 Próximos Passos

1. **Configure domínio personalizado** (opcional)
2. **Configure SSL** (automático na maioria das plataformas)
3. **Configure backup** do banco de dados
4. **Configure monitoramento** avançado

## 💰 Custos

### Gratuito
- **Render**: 750h/mês, 512MB RAM
- **Railway**: $5/mês de crédito (suficiente para projetos pequenos)
- **Heroku**: $7/mês (Eco dyno)

### Recomendação
Para projetos pequenos/médios: **Render** (gratuito)
Para projetos maiores: **Railway** ou **Heroku**

---

**🎯 Dica**: Comece com Render - é o mais fácil e gratuito para começar!
