const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

async function testContractCreation() {
  try {
    console.log('🧪 Testando criação de contratos...\n');

    // 1. Verificar se há funcionários e clientes
    const employees = await prisma.employee.findMany();
    const clients = await prisma.client.findMany();

    console.log(`📊 Funcionários encontrados: ${employees.length}`);
    console.log(`📊 Clientes encontrados: ${clients.length}\n`);

    if (employees.length === 0 || clients.length === 0) {
      console.log('❌ É necessário ter pelo menos um funcionário e um cliente');
      return;
    }

    const employee = employees[0];
    const client = clients[0];

    console.log(`👤 Funcionário: ${employee.name} (${employee.email})`);
    console.log(`👤 Cliente: ${client.name} (${client.email})\n`);

    // 2. Testar criação de contrato
    console.log('📝 Criando contrato de teste...');
    
    const testContract = await prisma.contract.create({
      data: {
        name: 'Contrato de Teste',
        description: 'Contrato criado para teste do sistema',
        status: 'DRAFT',
        value: 1500.50,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 dias
        employeeId: employee.id,
        clientId: client.id
      }
    });

    console.log('✅ Contrato criado com sucesso!');
    console.log(`   ID: ${testContract.id}`);
    console.log(`   Nome: ${testContract.name}`);
    console.log(`   Valor: R$ ${testContract.value}`);
    console.log(`   Status: ${testContract.status}`);
    console.log(`   Vencimento: ${testContract.dueDate.toLocaleDateString('pt-BR')}\n`);

    // 3. Verificar se o contrato foi criado corretamente
    const createdContract = await prisma.contract.findUnique({
      where: { id: testContract.id },
      include: {
        employee: true,
        client: true
      }
    });

    if (createdContract) {
      console.log('🔍 Verificação do contrato criado:');
      console.log(`   Funcionário: ${createdContract.employee.name}`);
      console.log(`   Cliente: ${createdContract.client.name}`);
      console.log(`   Criado em: ${createdContract.createdAt.toLocaleDateString('pt-BR')}\n`);
    }

    // 4. Testar ActivityLog
    console.log('📋 Verificando logs de atividade...');
    const activityLogs = await prisma.activityLog.findMany({
      where: {
        entityType: 'CONTRACT',
        entityId: testContract.id
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    console.log(`📊 Logs encontrados: ${activityLogs.length}`);
    activityLogs.forEach((log, index) => {
      console.log(`   ${index + 1}. ${log.action} - ${log.description}`);
    });

    console.log('\n🎉 Teste concluído com sucesso!');
    console.log('✅ O sistema está funcionando corretamente para criação de contratos.');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    console.error('Detalhes do erro:', error.message);
    
    if (error.code) {
      console.error('Código do erro:', error.code);
    }
  } finally {
    await prisma.$disconnect();
  }
}

testContractCreation();


