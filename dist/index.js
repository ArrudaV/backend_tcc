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
const auth_1 = require("./routes/auth");
const clients_1 = require("./routes/clients");
const contracts_1 = require("./routes/contracts");
const reports_1 = require("./routes/reports");
const app = (0, express_1.default)();
// Configuração de CORS para produção
const corsOptions = {
    origin: process.env.NODE_ENV === 'production'
        ? [process.env.FRONTEND_URL || 'https://your-app.vercel.app']
        : ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true
};
app.use((0, cors_1.default)(corsOptions));
app.use(express_1.default.json());
app.use(express_1.default.static(path.join(__dirname, '../public')));
// Health check para monitoramento
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});
// Rotas da API
app.use('/auth', auth_1.authRouter);
app.use('/clients', clients_1.clientsRouter);
app.use('/contracts', contracts_1.contractsRouter);
app.use('/reports', reports_1.reportsRouter);
// Rota para servir a página principal
app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});
// Rota catch-all para SPA (apenas para rotas que não começam com /api)
app.get('*', (req, res) => {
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
//# sourceMappingURL=index.js.map