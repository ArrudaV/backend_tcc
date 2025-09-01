const { PrismaClient } = require('../generated/prisma');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    // Verificar se já existe um funcionário
    const existingEmployee = await prisma.employee.findFirst({
      where: { email: 'admin@teste.com' }
    });

    if (existingEmployee) {
      console.log('Usuário funcionário já existe:', existingEmployee.email);
      return;
    }

    // Criar funcionário
    const hashedPassword = await bcrypt.hash('123456', 10);
    const employee = await prisma.employee.create({
      data: {
        name: 'Administrador',
        email: 'admin@teste.com',
        password: hashedPassword,
        role: 'EMPLOYEE'
      }
    });

    console.log('Funcionário criado com sucesso:', employee.email);

    // Criar um cliente de teste
    const client = await prisma.client.create({
      data: {
        name: 'Cliente Teste',
        email: 'cliente@teste.com',
        password: hashedPassword,
        createdById: employee.id
      }
    });

    console.log('Cliente criado com sucesso:', client.email);
    console.log('\nCredenciais de teste:');
    console.log('Funcionário: admin@teste.com / 123456');
    console.log('Cliente: cliente@teste.com / 123456');

  } catch (error) {
    console.error('Erro ao criar usuários de teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();


