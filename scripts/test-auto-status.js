const { PrismaClient } = require('../generated/prisma');
console.log('✅ PrismaClient importado com sucesso');

let ContractStatusService;
try {
  ContractStatusService = require('../dist/services/contractStatusService').ContractStatusService;
  console.log('✅ ContractStatusService importado com sucesso');
} catch (error) {
  console.error('❌ Erro ao importar ContractStatusService:', error);
  process.exit(1);
}

const prisma = new PrismaClient();
console.log('✅ PrismaClient instanciado');

async function testAutoStatus() {
  try {
    console.log('🧪 Testando sistema automático de status de contratos...\n');

    // Buscar funcionário e cliente existentes
    console.log('🔍 Buscando funcionário e cliente...');
    const employee = await prisma.employee.findFirst();
    const client = await prisma.client.findFirst();

    if (!employee || !client) {
      console.log('❌ Funcionário ou cliente não encontrado. Execute primeiro o script create-test-user.js');
      return;
    }

    console.log('👤 Funcionário:', employee.email);
    console.log('👥 Cliente:', client.email);
    console.log('');

    // Criar contratos de teste com diferentes datas de expiração
    const today = new Date();
    const contracts = [
      {
        name: 'Contrato Ativo (30 dias)',
        description: 'Contrato que vence em 30 dias - deve ficar ATIVO',
        value: 1000.00,
        expirationDate: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 dias
        autoStatus: true
      },
      {
        name: 'Contrato Expirando (10 dias)',
        description: 'Contrato que vence em 10 dias - deve ficar EXPIRANDO',
        value: 2000.00,
        expirationDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 dias
        autoStatus: true
      },
      {
        name: 'Contrato Expirado (5 dias atrás)',
        description: 'Contrato que venceu há 5 dias - deve ficar EXPIRADO',
        value: 1500.00,
        expirationDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 dias atrás
        autoStatus: true
      },
      {
        name: 'Contrato Manual',
        description: 'Contrato com status controlado manualmente',
        value: 3000.00,
        expirationDate: new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000), // 20 dias
        autoStatus: false,
        status: 'DRAFT'
      }
    ];

    console.log('📝 Criando contratos de teste...');

    for (const contractData of contracts) {
      const contract = await prisma.contract.create({
        data: {
          ...contractData,
          employeeId: employee.id,
          clientId: client.id
        }
      });

      console.log(`✅ ${contract.name} criado (ID: ${contract.id})`);
    }

    console.log('\n🔄 Atualizando status automaticamente...');

    // Atualizar status de todos os contratos
    await ContractStatusService.updateAllContractStatuses();

    console.log('✅ Status atualizados!');

    // Verificar status finais
    console.log('\n📊 Status finais dos contratos:');
    const allContracts = await prisma.contract.findMany({
      include: { client: true },
      orderBy: { id: 'asc' }
    });

    for (const contract of allContracts) {
      const daysUntilExpiration = contract.expirationDate
        ? Math.ceil((new Date(contract.expirationDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 1000))
        : 'N/A';

      console.log(`📋 ${contract.name}:`);
      console.log(`   Status: ${contract.status}`);
      console.log(`   Auto Status: ${contract.autoStatus ? '✅ Sim' : '❌ Não'}`);
      console.log(`   Vence em: ${daysUntilExpiration} dias`);
      console.log(`   Valor: R$ ${contract.value.toFixed(2)}`);
      console.log('');
    }

    console.log('🎉 Teste concluído com sucesso!');
    console.log('\n💡 Para testar no frontend:');
    console.log('1. Faça login como funcionário (admin@teste.com / 123456)');
    console.log('2. Vá para a aba de Contratos');
    console.log('3. Observe como os status são atualizados automaticamente');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

console.log('🚀 Iniciando teste...');
testAutoStatus().then(() => {
  console.log('✅ Teste finalizado');
}).catch((error) => {
  console.error('❌ Erro fatal:', error);
});
