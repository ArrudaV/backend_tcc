import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middlewares/auth';
import { z } from 'zod';
import { ActivityLogger } from '../services/activityLogger';

export const contractsRouter = Router();

const upsertSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'CANCELLED']).optional(),
  clientId: z.number().int(),
});

// CRUD completo para funcionários
contractsRouter.use(authenticate);

contractsRouter.get('/', requireRole('EMPLOYEE'), async (_req, res) => {
  const contracts = await prisma.contract.findMany({ include: { client: true }, orderBy: { id: 'desc' } });
  res.json(contracts);
});

// Cliente visualiza apenas os próprios contratos
contractsRouter.get('/my', requireRole('CLIENT'), async (req, res) => {
  const contracts = await prisma.contract.findMany({ 
    where: { clientId: req.user!.id }, 
    orderBy: { id: 'desc' },
    include: { client: true }
  });
  res.json(contracts);
});

contractsRouter.get('/:id', requireRole('EMPLOYEE'), async (req, res) => {
  const id = Number(req.params.id);
  const contract = await prisma.contract.findUnique({ 
    where: { id },
    include: { client: true }
  });
  if (!contract) return res.status(404).json({ message: 'Contrato não encontrado' });
  res.json(contract);
});

contractsRouter.post('/', requireRole('EMPLOYEE'), async (req, res) => {
  const parse = upsertSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json(parse.error.format());
  const { title, description, status, clientId } = parse.data;
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) return res.status(404).json({ message: 'Cliente não encontrado' });
  const contract = await prisma.contract.create({ data: { title, description, status, clientId, employeeId: req.user!.id } });
  
  // Registrar atividade
  await ActivityLogger.log({
    action: 'CREATE',
    entityType: 'CONTRACT',
    entityId: contract.id,
    description: `Contrato "${title}" foi criado pelo funcionário ${req.user!.id} para o cliente ${client.name}`,
    userId: req.user!.id,
    userRole: 'EMPLOYEE',
    userEmail: req.user!.email || 'unknown'
  });
  
  res.status(201).json(contract);
});

contractsRouter.put('/:id', requireRole('EMPLOYEE'), async (req, res) => {
  const id = Number(req.params.id);
  const parse = upsertSchema.partial({ clientId: true }).safeParse(req.body);
  if (!parse.success) return res.status(400).json(parse.error.format());
  const updated = await prisma.contract.update({ where: { id }, data: parse.data });
  
  // Registrar atividade
  await ActivityLogger.log({
    action: 'UPDATE',
    entityType: 'CONTRACT',
    entityId: id,
    description: `Contrato "${updated.title}" foi atualizado pelo funcionário ${req.user!.id}`,
    userId: req.user!.id,
    userRole: 'EMPLOYEE',
    userEmail: req.user!.email || 'unknown'
  });
  
  res.json(updated);
});

contractsRouter.delete('/:id', requireRole('EMPLOYEE'), async (req, res) => {
  const id = Number(req.params.id);
  
  // Buscar dados do contrato antes de deletar
  const contract = await prisma.contract.findUnique({ where: { id } });
  
  await prisma.contract.delete({ where: { id } });
  
  // Registrar atividade
  if (contract) {
    await ActivityLogger.log({
      action: 'DELETE',
      entityType: 'CONTRACT',
      entityId: id,
      description: `Contrato "${contract.title}" foi excluído pelo funcionário ${req.user!.id}`,
      userId: req.user!.id,
      userRole: 'EMPLOYEE',
      userEmail: req.user!.email || 'unknown'
    });
  }
  
  res.status(204).send();
});
