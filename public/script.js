// Variáveis globais
let currentUser = null;
let currentToken = null;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se há token salvo
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
        currentToken = savedToken;
        currentUser = JSON.parse(savedUser);
        showDashboard();
    }
    
    // Adicionar listeners para validação de senha
    setupPasswordValidation();
});

// Função para configurar validação de senha
function setupPasswordValidation() {
    const passwordInputs = ['register-password', 'client-password'];
    
    passwordInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', () => validatePassword(inputId));
            input.addEventListener('blur', () => validatePassword(inputId));
        }
    });
}

// Função para validar senha forte
function validatePassword(inputId) {
    const input = document.getElementById(inputId);
    const password = input.value;
    
    // Remover mensagem anterior
    const existingMessage = input.parentElement.querySelector('.password-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    if (!password) return true;
    
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    const passed = Object.values(requirements).filter(Boolean).length;
    const total = Object.keys(requirements).length;
    
    let message = '';
    let isValid = false;
    
    if (passed === total) {
        message = '✅ Senha forte!';
        isValid = true;
    } else if (passed >= 3) {
        message = '⚠️ Senha média. Para uma senha mais segura, adicione:';
        isValid = true;
    } else {
        message = '❌ Senha fraca. Para uma senha segura, você precisa de:';
        isValid = false;
    }
    
    // Adicionar detalhes específicos
    if (!requirements.length) message += '\n• Pelo menos 8 caracteres';
    if (!requirements.uppercase) message += '\n• Uma letra maiúscula (A-Z)';
    if (!requirements.lowercase) message += '\n• Uma letra minúscula (a-z)';
    if (!requirements.number) message += '\n• Um número (0-9)';
    if (!requirements.special) message += '\n• Um caractere especial (!@#$%^&*)';
    
    // Criar elemento de mensagem
    const messageElement = document.createElement('div');
    messageElement.className = 'password-message';
    messageElement.style.cssText = `
        font-size: 12px;
        margin-top: 5px;
        padding: 8px;
        border-radius: 4px;
        white-space: pre-line;
        line-height: 1.4;
    `;
    
    if (isValid) {
        messageElement.style.backgroundColor = passed === total ? '#d4edda' : '#fff3cd';
        messageElement.style.color = passed === total ? '#155724' : '#856404';
        messageElement.style.border = passed === total ? '1px solid #c3e6cb' : '1px solid #ffeaa7';
    } else {
        messageElement.style.backgroundColor = '#f8d7da';
        messageElement.style.color = '#721c24';
        messageElement.style.border = '1px solid #f5c6cb';
    }
    
    messageElement.textContent = message;
    input.parentElement.appendChild(messageElement);
    
    return isValid;
}

// Função para verificar se a senha é válida sem mostrar mensagem
function isPasswordValid(password) {
    if (!password) return false;
    
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    const passed = Object.values(requirements).filter(Boolean).length;
    return passed >= 3; // Mínimo 3 requisitos atendidos
}

// Funções de navegação
function showTab(tabName) {
    // Esconder todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });
    
    // Remover classe active de todos os botões
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar aba selecionada
    document.getElementById(tabName + '-tab').classList.remove('hidden');
    
    // Adicionar classe active ao botão
    event.target.classList.add('active');
}

function showEmployeeTab(tabName) {
    // Esconder todas as abas do dashboard
    document.querySelectorAll('#employee-dashboard .tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });
    
    // Remover classe active de todos os botões
    document.querySelectorAll('#employee-dashboard .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar aba selecionada
    document.getElementById(tabName + '-tab').classList.remove('hidden');
    
    // Adicionar classe active ao botão
    event.target.classList.add('active');
    
    // Carregar dados da aba
    if (tabName === 'clients') {
        loadClients();
    } else if (tabName === 'contracts') {
        loadContracts();
    } else if (tabName === 'reports') {
        loadStatistics();
        loadActivities();
    }
}

// Função para visualizar senha
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.parentElement.querySelector('.toggle-password');
    
    if (input.type === 'password') {
        input.type = 'text';
        button.textContent = '🙈';
    } else {
        input.type = 'password';
        button.textContent = '👁️';
    }
}

// Funções de autenticação
async function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const type = document.getElementById('login-type').value;
    
    if (!email || !password) {
        alert('Preencha todos os campos');
        return;
    }
    
    try {
        const endpoint = type === 'employee' ? '/auth/employee/login' : '/auth/client/login';
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentToken = data.token;
            currentUser = { email, role: type === 'employee' ? 'EMPLOYEE' : 'CLIENT' };
            
            // Salvar no localStorage
            localStorage.setItem('token', currentToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            showDashboard();
        } else {
            alert(data.message || 'Erro no login');
        }
    } catch (error) {
        alert('Erro de conexão');
        console.error(error);
    }
}

async function register() {
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    if (!name || !email || !password) {
        alert('Preencha todos os campos');
        return;
    }
    
    // Validar senha forte
    if (!isPasswordValid(password)) {
        alert('A senha deve ser mais forte. Verifique as dicas abaixo do campo de senha.');
        return;
    }
    
    try {
        const response = await fetch('/auth/employee/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Fazer login automático após cadastro bem-sucedido
            try {
                const loginResponse = await fetch('/auth/employee/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });
                
                const loginData = await loginResponse.json();
                
                if (loginResponse.ok) {
                    currentToken = loginData.token;
                    currentUser = { email, role: 'EMPLOYEE' };
                    
                    // Salvar no localStorage
                    localStorage.setItem('token', currentToken);
                    localStorage.setItem('user', JSON.stringify(currentUser));
                    
                    alert('Funcionário cadastrado e logado com sucesso! Bem-vindo ao sistema.');
                    showDashboard();
                } else {
                    alert('Funcionário cadastrado com sucesso! Faça login manualmente.');
                    showTab('login');
                }
            } catch (loginError) {
                alert('Funcionário cadastrado com sucesso! Faça login manualmente.');
                showTab('login');
            }
        } else {
            alert(data.message || 'Erro no cadastro');
        }
    } catch (error) {
        alert('Erro de conexão');
        console.error(error);
    }
}

function logout() {
    currentUser = null;
    currentToken = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showAuthScreen();
}

function showAuthScreen() {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('employee-dashboard').classList.add('hidden');
    document.getElementById('client-dashboard').classList.add('hidden');
    document.getElementById('user-info').classList.add('hidden');
}

function showDashboard() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('user-info').classList.remove('hidden');
    
    if (currentUser.role === 'EMPLOYEE') {
        document.getElementById('employee-dashboard').classList.remove('hidden');
        document.getElementById('client-dashboard').classList.add('hidden');
        document.getElementById('user-name').textContent = currentUser.email;
        document.getElementById('user-role').textContent = 'Funcionário';
        loadClients();
    } else {
        document.getElementById('client-dashboard').classList.remove('hidden');
        document.getElementById('employee-dashboard').classList.add('hidden');
        document.getElementById('user-name').textContent = currentUser.email;
        document.getElementById('user-role').textContent = 'Cliente';
        loadClientContracts();
    }
}

// Funções de clientes
function showClientForm(clientId = null) {
    document.getElementById('client-form').classList.remove('hidden');
    
    if (clientId) {
        // Modo edição
        document.getElementById('client-form-title').textContent = 'Editar Cliente';
        document.getElementById('client-save-btn').textContent = 'Salvar';
        document.getElementById('client-id').value = clientId;
        
        // Carregar dados do cliente
        loadClientData(clientId);
    } else {
        // Modo criação
        document.getElementById('client-form-title').textContent = 'Novo Cliente';
        document.getElementById('client-save-btn').textContent = 'Criar';
        document.getElementById('client-id').value = '';
        clearClientForm();
    }
}

function hideClientForm() {
    document.getElementById('client-form').classList.add('hidden');
    clearClientForm();
}

function clearClientForm() {
    document.getElementById('client-name').value = '';
    document.getElementById('client-email').value = '';
    document.getElementById('client-password').value = '';
    document.getElementById('client-id').value = '';
    
    // Remover mensagem de validação de senha
    const passwordMessage = document.querySelector('.password-message');
    if (passwordMessage) {
        passwordMessage.remove();
    }
}

async function loadClientData(clientId) {
    try {
        const response = await fetch(`/clients/${clientId}`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const client = await response.json();
            document.getElementById('client-name').value = client.name;
            document.getElementById('client-email').value = client.email;
            // Não carregamos a senha por segurança
        }
    } catch (error) {
        console.error('Erro ao carregar dados do cliente:', error);
    }
}

async function saveClient() {
    const clientId = document.getElementById('client-id').value;
    const name = document.getElementById('client-name').value;
    const email = document.getElementById('client-email').value;
    const password = document.getElementById('client-password').value;
    
    if (!name || !email) {
        alert('Preencha nome e email');
        return;
    }
    
    if (!clientId && !password) {
        alert('Senha é obrigatória na criação');
        return;
    }
    
    // Validar senha forte apenas na criação ou quando fornecida
    if ((!clientId || password) && !isPasswordValid(password)) {
        alert('A senha deve ser mais forte. Verifique as dicas abaixo do campo de senha.');
        return;
    }
    
    try {
        const method = clientId ? 'PUT' : 'POST';
        const url = clientId ? `/clients/${clientId}` : '/auth/client/register';
        
        const body = { name, email };
        if (password) {
            body.password = password;
        }
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify(body)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert(clientId ? 'Cliente atualizado com sucesso!' : 'Cliente criado com sucesso!');
            hideClientForm();
            loadClients();
        } else {
            alert(data.message || 'Erro ao salvar cliente');
        }
    } catch (error) {
        alert('Erro de conexão');
        console.error(error);
    }
}

async function loadClients() {
    try {
        const response = await fetch('/clients', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const clients = await response.json();
            displayClients(clients);
        } else {
            console.error('Erro ao carregar clientes');
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
}

function displayClients(clients) {
    const container = document.getElementById('clients-list');
    
    if (clients.length === 0) {
        container.innerHTML = '<p>Nenhum cliente cadastrado</p>';
        return;
    }
    
    container.innerHTML = clients.map(client => `
        <div class="list-item">
            <h3>${client.name}</h3>
            <p><strong>Email:</strong> ${client.email}</p>
            <p><strong>ID:</strong> ${client.id}</p>
            <div class="actions">
                <button onclick="showClientForm(${client.id})" class="edit">Editar</button>
                <button onclick="deleteClient(${client.id})" class="delete">Excluir</button>
            </div>
        </div>
    `).join('');
}

async function deleteClient(clientId) {
    if (!confirm('Tem certeza que deseja excluir este cliente?')) {
        return;
    }
    
    try {
        const response = await fetch(`/clients/${clientId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            alert('Cliente excluído com sucesso!');
            loadClients();
        } else {
            alert('Erro ao excluir cliente');
        }
    } catch (error) {
        alert('Erro de conexão');
        console.error(error);
    }
}

// Funções de contratos
function showContractForm(contractId = null) {
    document.getElementById('contract-form').classList.remove('hidden');
    
    if (contractId) {
        // Modo edição
        document.getElementById('contract-form-title').textContent = 'Editar Contrato';
        document.getElementById('contract-save-btn').textContent = 'Salvar';
        document.getElementById('contract-id').value = contractId;
        
        // Carregar dados do contrato
        loadContractData(contractId);
    } else {
        // Modo criação
        document.getElementById('contract-form-title').textContent = 'Novo Contrato';
        document.getElementById('contract-save-btn').textContent = 'Criar';
        document.getElementById('contract-id').value = '';
        clearContractForm();
    }
    
    loadClientsForContract();
}

function hideContractForm() {
    document.getElementById('contract-form').classList.add('hidden');
    clearContractForm();
}

function clearContractForm() {
    document.getElementById('contract-title').value = '';
    document.getElementById('contract-description').value = '';
    document.getElementById('contract-client').value = '';
    document.getElementById('contract-status').value = 'DRAFT';
    document.getElementById('contract-id').value = '';
}

async function loadContractData(contractId) {
    try {
        const response = await fetch(`/contracts/${contractId}`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const contract = await response.json();
            document.getElementById('contract-title').value = contract.title;
            document.getElementById('contract-description').value = contract.description || '';
            document.getElementById('contract-client').value = contract.clientId;
            document.getElementById('contract-status').value = contract.status;
        }
    } catch (error) {
        console.error('Erro ao carregar dados do contrato:', error);
    }
}

async function saveContract() {
    const contractId = document.getElementById('contract-id').value;
    const title = document.getElementById('contract-title').value;
    const description = document.getElementById('contract-description').value;
    const clientId = document.getElementById('contract-client').value;
    const status = document.getElementById('contract-status').value;
    
    if (!title || !clientId) {
        alert('Preencha título e cliente');
        return;
    }
    
    try {
        const method = contractId ? 'PUT' : 'POST';
        const url = contractId ? `/contracts/${contractId}` : '/contracts';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({
                title,
                description,
                clientId: parseInt(clientId),
                status
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert(contractId ? 'Contrato atualizado com sucesso!' : 'Contrato criado com sucesso!');
            hideContractForm();
            loadContracts();
        } else {
            alert(data.message || 'Erro ao salvar contrato');
        }
    } catch (error) {
        alert('Erro de conexão');
        console.error(error);
    }
}

async function loadClientsForContract() {
    try {
        const response = await fetch('/clients', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const clients = await response.json();
            const select = document.getElementById('contract-client');
            select.innerHTML = '<option value="">Selecione um cliente</option>' +
                clients.map(client => `<option value="${client.id}">${client.name} (${client.email})</option>`).join('');
        }
    } catch (error) {
        console.error('Erro ao carregar clientes:', error);
    }
}

async function loadContracts() {
    try {
        const response = await fetch('/contracts', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const contracts = await response.json();
            displayContracts(contracts);
        } else {
            console.error('Erro ao carregar contratos');
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
}

function displayContracts(contracts) {
    const container = document.getElementById('contracts-list');
    
    if (contracts.length === 0) {
        container.innerHTML = '<p>Nenhum contrato cadastrado</p>';
        return;
    }
    
    container.innerHTML = contracts.map(contract => `
        <div class="list-item">
            <h3>${contract.title}</h3>
            <p><strong>Cliente:</strong> ${contract.client.name}</p>
            <p><strong>Descrição:</strong> ${contract.description || 'N/A'}</p>
            <p><strong>Status:</strong> <span class="status ${contract.status.toLowerCase()}">${getStatusText(contract.status)}</span></p>
            <p><strong>Criado em:</strong> ${new Date(contract.createdAt).toLocaleDateString('pt-BR')}</p>
            <div class="actions">
                <button onclick="showContractForm(${contract.id})" class="edit">Editar</button>
                <button onclick="deleteContract(${contract.id})" class="delete">Excluir</button>
            </div>
        </div>
    `).join('');
}

function getStatusText(status) {
    const statusMap = {
        'DRAFT': 'Rascunho',
        'ACTIVE': 'Ativo',
        'CANCELLED': 'Cancelado'
    };
    return statusMap[status] || status;
}

async function deleteContract(contractId) {
    if (!confirm('Tem certeza que deseja excluir este contrato?')) {
        return;
    }
    
    try {
        const response = await fetch(`/contracts/${contractId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            alert('Contrato excluído com sucesso!');
            loadContracts();
        } else {
            alert('Erro ao excluir contrato');
        }
    } catch (error) {
        alert('Erro de conexão');
        console.error(error);
    }
}

// Funções para clientes visualizarem seus contratos
async function loadClientContracts() {
    try {
        console.log('Carregando contratos do cliente...');
        console.log('Token:', currentToken);
        
        const response = await fetch('/contracts/my', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        console.log('Response status:', response.status);
        
        if (response.ok) {
            const contracts = await response.json();
            console.log('Contratos recebidos:', contracts);
            displayClientContracts(contracts);
        } else {
            const errorData = await response.json();
            console.error('Erro ao carregar contratos:', errorData);
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
}

function displayClientContracts(contracts) {
    const container = document.getElementById('client-contracts');
    
    if (contracts.length === 0) {
        container.innerHTML = '<p>Você não possui contratos</p>';
        return;
    }
    
    container.innerHTML = contracts.map(contract => `
        <div class="list-item">
            <h3>${contract.title}</h3>
            <p><strong>Descrição:</strong> ${contract.description || 'N/A'}</p>
            <p><strong>Status:</strong> <span class="status ${contract.status.toLowerCase()}">${getStatusText(contract.status)}</span></p>
            <p><strong>Criado em:</strong> ${new Date(contract.createdAt).toLocaleDateString('pt-BR')}</p>
            <p><strong>Última atualização:</strong> ${new Date(contract.updatedAt).toLocaleDateString('pt-BR')}</p>
        </div>
    `).join('');
}

// Funções de Relatórios
async function loadStatistics() {
    try {
        const response = await fetch('/reports/statistics', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const stats = await response.json();
            displayStatistics(stats);
        } else {
            console.error('Erro ao carregar estatísticas');
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
}

function displayStatistics(stats) {
    const container = document.getElementById('statistics');
    
    container.innerHTML = `
        <div class="stat-card">
            <div class="stat-number">${stats.employees}</div>
            <div class="stat-label">Funcionários</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.clients}</div>
            <div class="stat-label">Clientes</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.contracts.total}</div>
            <div class="stat-label">Total de Contratos</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.contracts.active}</div>
            <div class="stat-label">Contratos Ativos</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.contracts.draft}</div>
            <div class="stat-label">Contratos em Rascunho</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.contracts.cancelled}</div>
            <div class="stat-label">Contratos Cancelados</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.recentActivities}</div>
            <div class="stat-label">Atividades (7 dias)</div>
        </div>
    `;
}

async function loadActivities() {
    try {
        const actionFilter = document.getElementById('activity-action-filter').value;
        const entityFilter = document.getElementById('activity-entity-filter').value;
        const userFilter = document.getElementById('activity-user-filter').value;
        
        let url = '/reports/activities?';
        if (actionFilter) url += `action=${actionFilter}&`;
        if (entityFilter) url += `entityType=${entityFilter}&`;
        if (userFilter) url += `userRole=${userFilter}&`;
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const activities = await response.json();
            displayActivities(activities);
        } else {
            console.error('Erro ao carregar atividades');
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
}

function displayActivities(activities) {
    const container = document.getElementById('activities-list');
    
    if (activities.length === 0) {
        container.innerHTML = '<p style="padding: 1rem; text-align: center; color: #6c757d;">Nenhuma atividade encontrada</p>';
        return;
    }
    
    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-content">
                <div class="activity-description">
                    <span class="activity-badge ${activity.action.toLowerCase()}">${getActionText(activity.action)}</span>
                    ${activity.description}
                </div>
                <div class="activity-meta">
                    <strong>Usuário:</strong> ${activity.userEmail} (${getRoleText(activity.userRole)})
                    ${activity.entityId ? `<br><strong>Entidade:</strong> ${getEntityText(activity.entityType)} #${activity.entityId}` : ''}
                </div>
            </div>
            <div class="activity-time">
                ${new Date(activity.createdAt).toLocaleString('pt-BR')}
            </div>
        </div>
    `).join('');
}

function getActionText(action) {
    const actionMap = {
        'CREATE': 'Criar',
        'UPDATE': 'Atualizar',
        'DELETE': 'Excluir',
        'LOGIN': 'Login',
        'LOGOUT': 'Logout'
    };
    return actionMap[action] || action;
}

function getRoleText(role) {
    const roleMap = {
        'EMPLOYEE': 'Funcionário',
        'CLIENT': 'Cliente'
    };
    return roleMap[role] || role;
}

function getEntityText(entity) {
    const entityMap = {
        'EMPLOYEE': 'Funcionário',
        'CLIENT': 'Cliente',
        'CONTRACT': 'Contrato'
    };
    return entityMap[entity] || entity;
}
