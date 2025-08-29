import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import * as path from 'path';
import { authRouter } from './routes/auth';
import { clientsRouter } from './routes/clients';
import { contractsRouter } from './routes/contracts';
import { reportsRouter } from './routes/reports';

const app = express();

// Configuração de CORS para produção
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? [process.env.FRONTEND_URL || 'https://your-app.vercel.app'] 
    : ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Health check para monitoramento
app.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Rotas da API
app.use('/auth', authRouter);
app.use('/clients', clientsRouter);
app.use('/contracts', contractsRouter);
app.use('/reports', reportsRouter);

// Rota para servir a página principal
app.get('/', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Rota catch-all para SPA (apenas para rotas que não começam com /api)
app.get('*', (req: Request, res: Response) => {
  // Se a rota começa com /api, retorna 404
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'API endpoint não encontrado' });
  }
  // Para outras rotas, serve o index.html (SPA)
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 API rodando na porta ${PORT}`);
  console.log(`🌐 Interface web disponível em: http://localhost:${PORT}`);
  console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
});
