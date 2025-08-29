#!/bin/bash

echo "🚀 Iniciando deploy da aplicação DGIA..."

# Verificar se estamos no branch main
if [ "$(git branch --show-current)" != "main" ]; then
    echo "❌ Erro: Deploy deve ser feito do branch main"
    exit 1
fi

# Verificar se há mudanças não commitadas
if [ -n "$(git status --porcelain)" ]; then
    echo "❌ Erro: Há mudanças não commitadas. Faça commit antes do deploy."
    exit 1
fi

# Build da aplicação
echo "📦 Fazendo build da aplicação..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Erro no build. Verifique os erros acima."
    exit 1
fi

# Teste do build
echo "🧪 Testando build..."
npm start &
PID=$!
sleep 5

# Verificar se a aplicação está rodando
if curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo "✅ Build testado com sucesso!"
    kill $PID
else
    echo "❌ Erro: Aplicação não está respondendo corretamente"
    kill $PID
    exit 1
fi

echo "✅ Deploy preparado com sucesso!"
echo ""
echo "📋 Próximos passos:"
echo "1. Push para GitHub: git push origin main"
echo "2. Configure as variáveis de ambiente na plataforma escolhida:"
echo "   - DATABASE_URL"
echo "   - JWT_SECRET"
echo "   - NODE_ENV=production"
echo ""
echo "🌐 Plataformas recomendadas:"
echo "   - Render: https://render.com"
echo "   - Railway: https://railway.app"
echo "   - Heroku: https://heroku.com"
