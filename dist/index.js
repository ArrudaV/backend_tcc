"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path = __importStar(require("path"));
const multer_1 = __importDefault(require("multer"));
const auth_1 = require("./routes/auth");
const clients_1 = require("./routes/clients");
const contracts_1 = require("./routes/contracts");
const reports_1 = require("./routes/reports");
const dashboard_1 = require("./routes/dashboard");
const app = (0, express_1.default)();
// Configuração do multer para upload de arquivos
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({
    storage: storage,
    fileFilter: (req, file, cb) => {
        // Permitir apenas PDFs e imagens
        if (file.mimetype === 'application/pdf' ||
            file.mimetype.startsWith('image/')) {
            cb(null, true);
        }
        else {
            cb(new Error('Apenas arquivos PDF e imagens são permitidos'));
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB
    }
});
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static(path.join(__dirname, '../public')));
app.use('/uploads', express_1.default.static(path.join(__dirname, '../uploads')));
// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});
// Rotas da API
app.use('/auth', auth_1.authRouter);
app.use('/clients', clients_1.clientsRouter);
app.use('/contracts', contracts_1.contractsRouter);
app.use('/reports', reports_1.reportsRouter);
app.use('/dashboard', dashboard_1.dashboardRouter);
// Rota para upload de arquivos
app.post('/upload', upload.single('contractFile'), (req, res) => {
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
    }
    catch (error) {
        console.error('Erro no upload:', error);
        res.status(500).json({ message: 'Erro ao fazer upload do arquivo' });
    }
});
// Rota para servir a página principal
app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});
// Middleware de erro para capturar erros do multer
app.use((error, req, res, next) => {
    console.error('🔍 Debug - Erro capturado pelo middleware:', error);
    if (error instanceof multer_1.default.MulterError) {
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
//# sourceMappingURL=index.js.map