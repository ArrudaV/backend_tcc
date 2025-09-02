import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import * as path from 'path';
import multer from 'multer';
import { authRouter } from './routes/auth';
import { clientsRouter } from './routes/clients';
import { contractsRouter } from './routes/contracts';
import { reportsRouter } from './routes/reports';
import { dashboardRouter } from './routes/dashboard';

const app = express();

// Configuração do multer para upload de arquivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Permitir apenas PDFs e imagens
    if (file.mimetype === 'application/pdf' || 
        file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos PDF e imagens são permitidos'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Rotas da API
app.use('/auth', authRouter);
app.use('/clients', clientsRouter);
app.use('/contracts', contractsRouter);
app.use('/reports', reportsRouter);
app.use('/dashboard', dashboardRouter);

// Rota para upload de arquivos
app.post('/upload', upload.single('contractFile'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Nenhum arquivo foi enviado' });
    }
    
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ 
      message: 'Arquivo enviado com sucesso',
      fileUrl,
      fileName: req.file.originalname,
      fileType: req.file.mimetype
    });
  } catch (error) {
    console.error('Erro no upload:', error);
    res.status(500).json({ message: 'Erro ao fazer upload do arquivo' });
  }
});

// Rota para servir a página principal
app.get('/', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Middleware de erro para capturar erros do multer
app.use((error: any, req: Request, res: Response, next: any) => {
  console.error('🔍 Debug - Erro capturado pelo middleware:', error);
  
  if (error instanceof multer.MulterError) {
    console.error('🔍 Debug - Erro do Multer:', error.code, error.message);
    
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Arquivo muito grande. Tamanho máximo: 10MB.' });
    }
    
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ message: 'Muitos arquivos enviados. Máximo: 1 arquivo.' });
    }
    
    return res.status(400).json({ message: `Erro no upload: ${error.message}` });
  }
  
  if (error.message && error.message.includes('Apenas arquivos PDF e imagens são permitidos')) {
    return res.status(400).json({ message: error.message });
  }
  
  console.error('🔍 Debug - Erro não tratado:', error);
  res.status(500).json({ message: 'Erro interno do servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API rodando na porta ${PORT}`);
  console.log(`Interface web disponível em: http://localhost:${PORT}`);
});
