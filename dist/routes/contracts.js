"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contractsRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middlewares/auth");
const zod_1 = require("zod");
const activityLogger_1 = require("../services/activityLogger");
exports.contractsRouter = (0, express_1.Router)();
const upsertSchema = zod_1.z.object({
    title: zod_1.z.string().min(1),
    description: zod_1.z.string().optional(),
    status: zod_1.z.enum(['DRAFT', 'ACTIVE', 'CANCELLED']).optional(),
    clientId: zod_1.z.number().int(),
});
// CRUD completo para funcionários
exports.contractsRouter.use(auth_1.authenticate);
exports.contractsRouter.get('/', (0, auth_1.requireRole)('EMPLOYEE'), async (_req, res) => {
    const contracts = await prisma_1.prisma.contract.findMany({ include: { client: true }, orderBy: { id: 'desc' } });
    res.json(contracts);
});
// Cliente visualiza apenas os próprios contratos
exports.contractsRouter.get('/my', (0, auth_1.requireRole)('CLIENT'), async (req, res) => {
    const contracts = await prisma_1.prisma.contract.findMany({
        where: { clientId: req.user.id },
        orderBy: { id: 'desc' },
        include: { client: true }
    });
    res.json(contracts);
});
exports.contractsRouter.get('/:id', (0, auth_1.requireRole)('EMPLOYEE'), async (req, res) => {
    const id = Number(req.params.id);
    const contract = await prisma_1.prisma.contract.findUnique({
        where: { id },
        include: { client: true }
    });
    if (!contract)
        return res.status(404).json({ message: 'Contrato não encontrado' });
    res.json(contract);
});
exports.contractsRouter.post('/', (0, auth_1.requireRole)('EMPLOYEE'), async (req, res) => {
    const parse = upsertSchema.safeParse(req.body);
    if (!parse.success)
        return res.status(400).json(parse.error.format());
    const { title, description, status, clientId } = parse.data;
    const client = await prisma_1.prisma.client.findUnique({ where: { id: clientId } });
    if (!client)
        return res.status(404).json({ message: 'Cliente não encontrado' });
    const contract = await prisma_1.prisma.contract.create({ data: { title, description, status, clientId, employeeId: req.user.id } });
    // Registrar atividade
    await activityLogger_1.ActivityLogger.log({
        action: 'CREATE',
        entityType: 'CONTRACT',
        entityId: contract.id,
        description: `Contrato "${title}" foi criado pelo funcionário ${req.user.id} para o cliente ${client.name}`,
        userId: req.user.id,
        userRole: 'EMPLOYEE',
        userEmail: req.user.email || 'unknown'
    });
    res.status(201).json(contract);
});
exports.contractsRouter.put('/:id', (0, auth_1.requireRole)('EMPLOYEE'), async (req, res) => {
    const id = Number(req.params.id);
    const parse = upsertSchema.partial({ clientId: true }).safeParse(req.body);
    if (!parse.success)
        return res.status(400).json(parse.error.format());
    const updated = await prisma_1.prisma.contract.update({ where: { id }, data: parse.data });
    // Registrar atividade
    await activityLogger_1.ActivityLogger.log({
        action: 'UPDATE',
        entityType: 'CONTRACT',
        entityId: id,
        description: `Contrato "${updated.title}" foi atualizado pelo funcionário ${req.user.id}`,
        userId: req.user.id,
        userRole: 'EMPLOYEE',
        userEmail: req.user.email || 'unknown'
    });
    res.json(updated);
});
exports.contractsRouter.delete('/:id', (0, auth_1.requireRole)('EMPLOYEE'), async (req, res) => {
    const id = Number(req.params.id);
    // Buscar dados do contrato antes de deletar
    const contract = await prisma_1.prisma.contract.findUnique({ where: { id } });
    await prisma_1.prisma.contract.delete({ where: { id } });
    // Registrar atividade
    if (contract) {
        await activityLogger_1.ActivityLogger.log({
            action: 'DELETE',
            entityType: 'CONTRACT',
            entityId: id,
            description: `Contrato "${contract.title}" foi excluído pelo funcionário ${req.user.id}`,
            userId: req.user.id,
            userRole: 'EMPLOYEE',
            userEmail: req.user.email || 'unknown'
        });
    }
    res.status(204).send();
});
//# sourceMappingURL=contracts.js.map