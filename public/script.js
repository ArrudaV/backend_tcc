/**
 * SISTEMA DE GESTÃO DE CONTRATOS - FRONTEND
 * 
 * Este arquivo contém toda a lógica do frontend para:
 * - Autenticação de usuários (login/registro)
 * - Gestão de clientes e contratos
 * - Dashboard com estatísticas
 * - Sistema de notificações
 */

// ========================================
// VARIÁVEIS GLOBAIS
// ========================================

/** Usuário atualmente logado no sistema */
let currentUser = null;

/** Token de autenticação JWT */
let currentToken = null;

// ========================================
// INICIALIZAÇÃO DO SISTEMA
// ========================================

/**
 * Inicializa o sistema quando a página carrega
 * - Verifica se há usuário logado
 * - Configura validações de senha
 * - Mostra dashboard se autenticado
 */
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se há token salvo
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
        currentToken = savedToken;
        currentUser = JSON.parse(savedUser);
        showDashboard();
    }
    
    // Configurar validações de senha
    setupPasswordValidation();
});

// ========================================
// FUNÇÕES DE VALIDAÇÃO E UTILIDADES
// ========================================

/**
 * Configura a validação de senha para todos os campos de senha
 * - Adiciona listeners para input e blur
 * - Valida senha em tempo real
 */
function setupPasswordValidation() {
    const passwordInputs = ['register-password', 'client-password', 'login-password'];
    
    passwordInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', () => validatePassword(inputId));
            input.addEventListener('blur', () => validatePassword(inputId));
        }
    });
}

/**
 * Alterna a visibilidade da senha entre mostrada e oculta
 * - Muda o tipo do input entre 'password' e 'text'
 * - Atualiza o ícone do botão (olho aberto/fechado)
 * - Atualiza o tooltip do botão
 * 
 * @param {string} inputId - ID do campo de senha
 */
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    const svg = button.querySelector('svg');
    
    if (input.type === 'password') {
        // Mostrar senha
        input.type = 'text';
        button.title = 'Ocultar senha';
        // Ícone de olho fechado
        svg.innerHTML = '<path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>';
    } else {
        // Ocultar senha
        input.type = 'password';
        button.title = 'Mostrar senha';
        // Ícone de olho aberto
        svg.innerHTML = '<path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>';
    }
}

/**
 * Valida se a senha atende aos critérios de segurança
 * - Verifica comprimento mínimo (8 caracteres)
 * - Verifica presença de maiúsculas, minúsculas, números e caracteres especiais
 * - Exibe feedback visual em tempo real
 * 
 * @param {string} inputId - ID do campo de senha
 * @returns {boolean} - true se a senha é válida
 */
function validatePassword(inputId) {
    const input = document.getElementById(inputId);
    const password = input.value;
    
    // Remover mensagem anterior
    const existingMessage = input.parentElement.querySelector('.password-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    if (!password) return true;
    
    // Critérios de segurança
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
    
    // Determinar força da senha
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
    
    // Adicionar detalhes específicos dos critérios não atendidos
    if (!requirements.length) message += '\n• Pelo menos 8 caracteres';
    if (!requirements.uppercase) message += '\n• Uma letra maiúscula (A-Z)';
    if (!requirements.lowercase) message += '\n• Uma letra minúscula (a-z)';
    if (!requirements.number) message += '\n• Um número (0-9)';
    if (!requirements.special) message += '\n• Um caractere especial (!@#$%^&*)';
    
    // Criar e estilizar elemento de mensagem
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
    
    // Aplicar cores baseadas na força da senha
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

// ========================================
// FUNÇÕES DE NAVEGAÇÃO E INTERFACE
// ========================================

/**
 * Alterna entre as abas de autenticação (login/registro)
 * - Esconde todas as abas
 * - Mostra a aba selecionada
 * - Atualiza estado visual dos botões
 * 
 * @param {string} tabName - Nome da aba ('login' ou 'register')
 */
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

/**
 * Alterna entre as abas do dashboard do funcionário
 * - Dashboard, Clientes, Contratos, Relatórios
 * - Carrega dados específicos de cada aba
 * - Atualiza estado visual dos botões
 * 
 * @param {string} tabName - Nome da aba do dashboard
 */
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
    
    // Carregar dados específicos da aba
    switch(tabName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'clients':
            loadClients();
            break;
        case 'contracts':
            loadContracts();
            break;
        case 'reports':
            loadStatistics();
            loadActivities();
            break;
    }
}

// ========================================
// FUNÇÕES DE AUTENTICAÇÃO
// ========================================

/**
 * Realiza o login do usuário no sistema
 * - Valida credenciais no backend
 * - Armazena token e dados do usuário
 * - Redireciona para dashboard apropriado
 */
async function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const type = document.getElementById('login-type').value;
    
    if (!email || !password) {
        showNotification('Preencha todos os campos', 'warning');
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
            
            // Verificar se o backend retornou dados do usuário
            if (data.user) {
                currentUser = {
                    id: data.user.id,
                    name: data.user.name,
                    email: data.user.email,
                    role: data.user.role
                };
            } else {
                // Fallback: usar email e role
                currentUser = { 
                    email, 
                    role: type === 'employee' ? 'EMPLOYEE' : 'CLIENT' 
                };
            }
            
            // Salvar no localStorage
            localStorage.setItem('token', currentToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            // Redirecionar automaticamente para o dashboard
            showNotification('Login realizado com sucesso! Bem-vindo ao sistema.', 'success');
            showDashboard();
        } else {
            showNotification(data.message || 'Erro no login', 'error');
        }
    } catch (error) {
        showNotification('Erro de conexão. Verifique sua internet e tente novamente.', 'error');
        console.error(error);
    }
}

async function register() {
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    if (!name || !email || !password) {
        showNotification('Preencha todos os campos', 'warning');
        return;
    }
    
    // Validar senha forte
    if (!isPasswordValid(password)) {
        showNotification('A senha deve ser mais forte. Verifique as dicas abaixo do campo de senha.', 'warning');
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
                    
                    // Verificar se o backend retornou dados do usuário
                    if (loginData.user) {
                        currentUser = {
                            id: loginData.user.id,
                            name: loginData.user.name,
                            email: loginData.user.email,
                            role: loginData.user.role
                        };
                    } else {
                        // Fallback: usar email e role
                        currentUser = { email, role: 'EMPLOYEE' };
                    }
                    
                    // Salvar no localStorage
                    localStorage.setItem('token', currentToken);
                    localStorage.setItem('user', JSON.stringify(currentUser));
                    
                    // Redirecionar automaticamente para o dashboard
                    showNotification('Funcionário cadastrado e logado com sucesso! Bem-vindo ao sistema.', 'success');
                    showDashboard();
                } else {
                    showNotification('Funcionário cadastrado com sucesso! Faça login manualmente.', 'info');
                    showTab('login');
                }
            } catch (loginError) {
                showNotification('Funcionário cadastrado com sucesso! Faça login manualmente.', 'info');
                showTab('login');
            }
        } else {
            showNotification(data.message || 'Erro no cadastro', 'error');
        }
    } catch (error) {
        showNotification('Erro de conexão. Verifique sua internet e tente novamente.', 'error');
        console.error(error);
    }
}

/**
 * Realiza o logout do usuário
 * - Limpa dados da sessão atual
 * - Remove token e usuário do localStorage
 * - Retorna para tela de autenticação
 */
function logout() {
    currentUser = null;
    currentToken = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showAuthScreen();
}

/**
 * Exibe a tela de autenticação
 * - Esconde todos os dashboards
 * - Mostra formulários de login/registro
 */
function showAuthScreen() {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('employee-dashboard').classList.add('hidden');
    document.getElementById('client-dashboard').classList.add('hidden');
    document.getElementById('user-info').classList.add('hidden');
}

/**
 * Exibe o dashboard apropriado baseado no tipo de usuário
 * - Funcionários: Dashboard completo com todas as funcionalidades
 * - Clientes: Dashboard limitado apenas aos seus contratos
 */
function showDashboard() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('user-info').classList.remove('hidden');
    
    if (currentUser.role === 'EMPLOYEE') {
        document.getElementById('employee-dashboard').classList.remove('hidden');
        document.getElementById('client-dashboard').classList.add('hidden');
        
        const userNameElement = document.getElementById('user-name');
        const displayName = currentUser.name || currentUser.email;
        userNameElement.textContent = displayName;
        
        document.getElementById('user-role').textContent = 'Funcionário';
        loadDashboard();
    } else {
        document.getElementById('client-dashboard').classList.remove('hidden');
        document.getElementById('employee-dashboard').classList.add('hidden');
        
        const userNameElement = document.getElementById('user-name');
        const displayName = currentUser.name || currentUser.email;
        userNameElement.textContent = displayName;
        
        document.getElementById('user-role').textContent = 'Cliente';
        loadClientContracts();
    }
}

// ========================================
// FUNÇÕES DE GESTÃO DE CLIENTES
// ========================================

/**
 * Exibe o formulário de cliente
 * - Modo criação: formulário vazio
 * - Modo edição: preenche com dados existentes
 * 
 * @param {number|null} clientId - ID do cliente para edição, null para criação
 */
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

/**
 * Esconde o formulário de cliente
 * - Oculta formulário de criação/edição
 * - Limpa campos para próxima utilização
 */
function hideClientForm() {
    document.getElementById('client-form').classList.add('hidden');
    clearClientForm();
}

/**
 * Limpa todos os campos do formulário de cliente
 * - Remove valores dos inputs
 * - Remove mensagens de validação
 * - Prepara formulário para novo uso
 */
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

/**
 * Carrega dados de um cliente para edição
 * - Busca cliente específico no backend
 * - Preenche formulário com dados existentes
 * - Não carrega senha por segurança
 * 
 * @param {number} clientId - ID do cliente a ser editado
 */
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

/**
 * Salva ou atualiza um cliente no sistema
 * - Valida dados obrigatórios
 * - Envia para backend via API
 * - Atualiza interface após sucesso
 */
async function saveClient() {
    const clientId = document.getElementById('client-id').value;
    const name = document.getElementById('client-name').value;
    const email = document.getElementById('client-email').value;
    const password = document.getElementById('client-password').value;
    
    if (!name || !email) {
        showNotification('Preencha nome e email', 'warning');
        return;
    }
    
    if (!clientId && !password) {
        showNotification('Senha é obrigatória na criação', 'warning');
        return;
    }
    
    // Validar senha forte apenas na criação ou quando fornecida
    if ((!clientId || password) && !isPasswordValid(password)) {
        showNotification('A senha deve ser mais forte. Verifique as dicas abaixo do campo de senha.', 'warning');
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
            showNotification(clientId ? 'Cliente atualizado com sucesso!' : 'Cliente criado com sucesso!', 'success');
            hideClientForm();
            loadClients();
        } else {
            showNotification(data.message || 'Erro ao salvar cliente', 'error');
        }
    } catch (error) {
        showNotification('Erro de conexão. Verifique sua internet e tente novamente.', 'error');
        console.error(error);
    }
}

/**
 * Carrega a lista de clientes do backend
 * - Busca todos os clientes via API
 * - Exibe na interface com opções de edição/exclusão
 * - Atualiza lista em tempo real
 */
async function loadClients() {
    try {
        // Limpar campo de busca
        const searchInput = document.getElementById('clients-search');
        if (searchInput) {
            searchInput.value = '';
        }
        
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
        container.innerHTML = '<div class="no-data">Nenhum cliente encontrado</div>';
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
            showNotification('Cliente excluído com sucesso!', 'success');
            loadClients();
        } else {
            showNotification('Erro ao excluir cliente', 'error');
        }
    } catch (error) {
        showNotification('Erro de conexão. Verifique sua internet e tente novamente.', 'error');
        console.error(error);
    }
}

// Funções de contratos
let currentFileUpload = null; // Variável global para armazenar dados do arquivo



/**
 * Exibe o formulário de contrato
 * - Modo criação: formulário vazio
 * - Modo edição: preenche com dados existentes
 * - Configura campos especiais (autoStatus, status)
 * 
 * @param {number|null} contractId - ID do contrato para edição, null para criação
 */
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

/**
 * Esconde o formulário de contrato
 * - Oculta formulário de criação/edição
 * - Limpa campos para próxima utilização
 */
function hideContractForm() {
    document.getElementById('contract-form').classList.add('hidden');
    clearContractForm();
}

/**
 * Limpa todos os campos do formulário de contrato
 * - Remove valores dos inputs
 * - Limpa preview de arquivo
 * - Reseta autoStatus para true
 * - Atualiza texto de ajuda do status
 */
function clearContractForm() {
    document.getElementById('contract-name').value = '';
    document.getElementById('contract-description').value = '';
    document.getElementById('contract-client').value = '';
    document.getElementById('contract-value').value = '';
    document.getElementById('contract-expiration-date').value = '';
    document.getElementById('contract-file').value = '';
    document.getElementById('contract-status').value = 'DRAFT';
    document.getElementById('contract-id').value = '';
    document.getElementById('contract-auto-status').checked = true;
    
    // Limpar preview do arquivo
    const filePreview = document.getElementById('file-preview');
    filePreview.innerHTML = '';
    filePreview.classList.add('hidden');
    
    // Atualizar texto de ajuda do status
    updateStatusHelpText();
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
            
            
            // Primeiro carregar os clientes para garantir que o select esteja populado
            await loadClientsForContract();
            
            // Agora preencher os campos
            document.getElementById('contract-name').value = contract.name;
            document.getElementById('contract-description').value = contract.description || '';
            document.getElementById('contract-value').value = contract.value;
            document.getElementById('contract-status').value = contract.status;
            document.getElementById('contract-client').value = contract.clientId;
            document.getElementById('contract-auto-status').checked = contract.autoStatus !== false;
            
            
            
            // Definir data de expiração se existir
            if (contract.expirationDate) {
                const expirationDate = new Date(contract.expirationDate);
                document.getElementById('contract-expiration-date').value = expirationDate.toISOString().split('T')[0];
            }
            
            // Mostrar arquivo atual se existir
            if (contract.fileUrl) {
                const filePreview = document.getElementById('file-preview');
                filePreview.innerHTML = `
                    <div class="current-file">
                        <strong>Arquivo atual:</strong> 
                        <a href="${contract.fileUrl}" target="_blank">${contract.fileName || 'Ver arquivo'}</a>
                    </div>
                `;
                filePreview.classList.remove('hidden');
            }
            
            // Atualizar texto de ajuda do status
            updateStatusHelpText();
            
            
        }
    } catch (error) {
        console.error('Erro ao carregar dados do contrato:', error);
    }
}

async function saveContract() {
    const contractId = document.getElementById('contract-id').value;
    const name = document.getElementById('contract-name').value.trim();
    const description = document.getElementById('contract-description').value.trim();
    const clientId = document.getElementById('contract-client').value;
    const valueInput = document.getElementById('contract-value').value;
    const expirationDate = document.getElementById('contract-expiration-date').value;
    const status = document.getElementById('contract-status').value;
    
    // Validações básicas
    if (!name) {
        showNotification('Nome do contrato é obrigatório', 'error');
        return;
    }
    
    if (!clientId) {
        showNotification('Selecione um cliente', 'error');
        return;
    }
    
    if (!valueInput || isNaN(parseFloat(valueInput)) || parseFloat(valueInput) <= 0) {
        showNotification('Valor deve ser um número positivo', 'error');
        return;
    }
    
    const value = parseFloat(valueInput);
    
    // Upload do arquivo se houver um novo
    let fileData = null;
    if (currentFileUpload) {
        try {
            const formData = new FormData();
            formData.append('contractFile', currentFileUpload);
            
            const uploadResponse = await fetch('/upload', {
                method: 'POST',
                body: formData
            });
            
            if (uploadResponse.ok) {
                fileData = await uploadResponse.json();
            } else {
                const errorData = await uploadResponse.json();
                showNotification('Erro ao fazer upload do arquivo: ' + (errorData.message || 'Erro desconhecido'), 'error');
                return;
            }
        } catch (error) {
            console.error('Erro no upload:', error);
            showNotification('Erro ao fazer upload do arquivo. Tente novamente.', 'error');
            return;
        }
    }
    
    try {
        const method = contractId ? 'PUT' : 'POST';
        const url = contractId ? `/contracts/${contractId}` : '/contracts';
        
        // Obter o valor do checkbox de status automático
        const autoStatus = document.getElementById('contract-auto-status').checked;
        
        const requestData = {
            name,
            description: description || undefined,
            clientId: parseInt(clientId),
            value,
            autoStatus: autoStatus,
            status: status || 'DRAFT'
        };
        
        // Adicionar data de expiração se fornecida
        if (expirationDate) {
            requestData.expirationDate = expirationDate;
        }
        
        // Se o status automático estiver ativo, não enviar o status manual
        if (autoStatus) {
            delete requestData.status;
        }
        
        // Adicionar dados do arquivo se houver upload
        if (fileData) {
            requestData.fileUrl = fileData.fileUrl;
            requestData.fileName = fileData.fileName;
            requestData.fileType = fileData.fileType;
        }
        
        console.log('Enviando dados:', requestData);
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify(requestData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Mostrar mensagem de sucesso específica
            if (contractId) {
                showNotification('Contrato atualizado com sucesso!', 'success');
            } else {
                showNotification('Contrato criado com sucesso!', 'success');
            }
            
            hideContractForm();
            loadContracts();
            currentFileUpload = null; // Limpar arquivo atual
        } else {
            let errorMessage = 'Erro ao salvar contrato';
            
            if (data.message) {
                errorMessage = data.message;
            } else if (data.errors) {
                // Se há erros de validação específicos
                const errorDetails = Object.values(data.errors).map(err => 
                    Array.isArray(err) ? err.join(', ') : err
                ).join('\n');
                errorMessage = `Erros de validação:\n${errorDetails}`;
            }
            
            showNotification(`Erro: ${errorMessage}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao salvar contrato:', error);
        showNotification('Erro de conexão. Verifique sua internet e tente novamente.', 'error');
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

/**
 * Carrega a lista de contratos do backend
 * - Busca todos os contratos via API
 * - Exibe na interface com opções de edição/exclusão
 * - Atualiza lista em tempo real
 */
async function loadContracts() {
    try {
        // Limpar campo de busca
        const searchInput = document.getElementById('contracts-search');
        if (searchInput) {
            searchInput.value = '';
        }
        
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
        container.innerHTML = '<div class="no-data">Nenhum contrato encontrado</div>';
        return;
    }
    
    container.innerHTML = contracts.map(contract => `
        <div class="list-item">
            <h3>${contract.name}</h3>
            <p><strong>Cliente:</strong> ${contract.client.name}</p>
            <p><strong>Valor:</strong> R$ ${parseFloat(contract.value).toFixed(2)}</p>
            <p><strong>Descrição:</strong> ${contract.description || 'N/A'}</p>
            <p><strong>Status:</strong> <span class="status ${contract.status.toLowerCase()}">${getStatusText(contract.status)}</span></p>
            ${contract.expirationDate ? `<p><strong>Expira em:</strong> ${new Date(contract.expirationDate).toLocaleDateString('pt-BR')}</p>` : ''}
            <p><strong>Criado em:</strong> ${new Date(contract.createdAt).toLocaleDateString('pt-BR')}</p>
            ${contract.fileUrl ? `<p><strong>Arquivo:</strong> <a href="${contract.fileUrl}" target="_blank" class="download-link">📄 ${contract.fileName || 'Baixar Contrato'}</a></p>` : ''}
            <div class="actions">
                <button onclick="showContractForm(${contract.id})" class="edit">Editar</button>
                <button onclick="deleteContract(${contract.id})" class="delete">Excluir</button>
            </div>
        </div>
    `).join('');
}

/**
 * Converte código de status para texto legível
 * - ACTIVE → "Ativo"
 * - EXPIRING → "Expirando"
 * - EXPIRED → "Expirado"
 * - DRAFT → "Rascunho"
 * - CANCELLED → "Cancelado"
 * 
 * @param {string} status - Código do status
 * @returns {string} - Texto do status em português
 */
function getStatusText(status) {
    const statusMap = {
        'DRAFT': 'Rascunho',
        'ACTIVE': 'Ativo',
        'EXPIRING': 'Expirando',
        'EXPIRED': 'Expirado'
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
            showNotification('Contrato excluído com sucesso!', 'success');
            loadContracts();
        } else {
            showNotification('Erro ao excluir contrato', 'error');
        }
    } catch (error) {
        showNotification('Erro de conexão. Verifique sua internet e tente novamente.', 'error');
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
            <h3>${contract.name}</h3>
            <p><strong>Descrição:</strong> ${contract.description || 'N/A'}</p>
            <p><strong>Valor:</strong> R$ ${parseFloat(contract.value).toFixed(2)}</p>
            <p><strong>Status:</strong> <span class="status ${contract.status.toLowerCase()}">${getStatusText(contract.status)}</span></p>
            ${contract.expirationDate ? `<p><strong>Expira em:</strong> ${new Date(contract.expirationDate).toLocaleDateString('pt-BR')}</p>` : ''}
            <p><strong>Criado em:</strong> ${new Date(contract.createdAt).toLocaleDateString('pt-BR')}</p>
            <p><strong>Última atualização:</strong> ${new Date(contract.updatedAt).toLocaleDateString('pt-BR')}</p>
            ${contract.fileUrl ? `<p><strong>Arquivo:</strong> <a href="${contract.fileUrl}" target="_blank" class="download-link">📄 Baixar Contrato</a></p>` : ''}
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
            <div class="stat-number">${stats.contracts.expiring || 0}</div>
            <div class="stat-label">Contratos Expirando</div>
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

// Funções do Dashboard
/**
 * Carrega dados do dashboard principal
 * - Estatísticas gerais (total, ativos, expirando, cancelados)
 * - Lista de contratos expirando
 * - Atualiza interface com dados em tempo real
 */
async function loadDashboard() {
    try {
        const response = await fetch('/dashboard', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            displayDashboardStats(data.statistics);
            displayExpiringContracts(data.expiringContracts || []);
        } else {
            console.error('Erro ao carregar dashboard');
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
}

function displayDashboardStats(stats) {
    const container = document.getElementById('dashboard-stats');
    
    container.innerHTML = `
        <div class="stat-card">
            <div class="stat-number">${stats.totalContracts}</div>
            <div class="stat-label">Total de Contratos</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.activeContracts}</div>
            <div class="stat-label">Contratos Ativos</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.expiringContracts || 0}</div>
            <div class="stat-label">Contratos Expirando</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.expiredContracts}</div>
            <div class="stat-label">Contratos Cancelados</div>
        </div>
    `;
}

function displayExpiringContracts(contracts) {
    const container = document.getElementById('active-contracts-list');
    
    if (contracts.length === 0) {
        container.innerHTML = '<div class="no-data">Nenhum contrato expirando encontrado</div>';
        return;
    }
    
    container.innerHTML = contracts.map(contract => `
        <div class="contract-card">
            <div class="contract-header">
                <div class="contract-title">${contract.name}</div>
                <span class="contract-status expiring">Expirando</span>
            </div>
            <div class="contract-client">
                <strong>Cliente:</strong> ${contract.client.name} (${contract.client.email})
            </div>
            <div class="contract-value">
                <strong>Valor:</strong> R$ ${parseFloat(contract.value).toFixed(2)}
            </div>
            <div class="contract-description">
                ${contract.description || 'Sem descrição'}
            </div>
            ${contract.expirationDate ? `<div class="contract-expiration">
                <strong>Expira em:</strong> ${new Date(contract.expirationDate).toLocaleDateString('pt-BR')}
            </div>` : ''}
            ${contract.fileUrl ? `<div class="contract-file">
                <strong>Arquivo:</strong> <a href="${contract.fileUrl}" target="_blank" class="download-link">📄 ${contract.fileName || 'Baixar Contrato'}</a>
            </div>` : ''}
            <div class="contract-meta">
                <span>Criado em: ${new Date(contract.createdAt).toLocaleDateString('pt-BR')}</span>
                <span>ID: #${contract.id}</span>
            </div>
        </div>
    `).join('');
}



function refreshDashboard() {
    // Limpar campo de busca
    const searchInput = document.getElementById('dashboard-search');
    if (searchInput) {
        searchInput.value = '';
    }
    loadDashboard();
}

// Funções de busca
function searchDashboard(query) {
    console.log('Buscando no dashboard:', query);
    if (query.trim() === '') {
        // Limpar timeout se existir
        clearTimeout(window.dashboardSearchTimeout);
        loadDashboard();
        return;
    }
    
    // Adicionar um pequeno delay para evitar muitas requisições
    clearTimeout(window.dashboardSearchTimeout);
    window.dashboardSearchTimeout = setTimeout(() => {
        loadDashboardWithSearch(query);
    }, 300);
}

async function loadDashboardWithSearch(search) {
    try {
        console.log('Fazendo busca no dashboard:', search);
        
        // Mostrar indicador de carregamento na seção de contratos
        const contractsContainer = document.getElementById('active-contracts-list');
        
        contractsContainer.innerHTML = '<div class="no-data">Buscando contratos...</div>';
        
        const response = await fetch(`/dashboard?search=${encodeURIComponent(search)}`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('Dados recebidos do dashboard:', data);
            
            // Atualizar apenas as seções que mudam com a busca
            displayExpiringContracts(data.expiringContracts || []);
            
            // Não atualizar as estatísticas durante a busca para evitar piscar
        } else {
            console.error('Erro ao buscar no dashboard:', response.status);
            const errorData = await response.json();
            console.error('Erro detalhado:', errorData);
            contractsContainer.innerHTML = '<div class="no-data">Erro ao buscar. Tente novamente.</div>';
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
        const contractsContainer = document.getElementById('active-contracts-list');
        contractsContainer.innerHTML = '<div class="no-data">Erro de conexão. Tente novamente.</div>';
    }
}

function searchClients(query) {
    console.log('Buscando clientes:', query);
    if (query.trim() === '') {
        // Limpar timeout se existir
        clearTimeout(window.clientsSearchTimeout);
        loadClients();
        return;
    }
    
    // Adicionar um pequeno delay para evitar muitas requisições
    clearTimeout(window.clientsSearchTimeout);
    window.clientsSearchTimeout = setTimeout(() => {
        loadClientsWithSearch(query);
    }, 300);
}

async function loadClientsWithSearch(search) {
    try {
        console.log('Fazendo busca de clientes:', search);
        
        // Mostrar indicador de carregamento
        const container = document.getElementById('clients-list');
        container.innerHTML = '<div class="no-data">Buscando clientes...</div>';
        
        const response = await fetch(`/clients?search=${encodeURIComponent(search)}`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const clients = await response.json();
            console.log('Clientes encontrados:', clients);
            displayClients(clients);
        } else {
            console.error('Erro ao buscar clientes:', response.status);
            const errorData = await response.json();
            console.error('Erro detalhado:', errorData);
            container.innerHTML = '<div class="no-data">Erro ao buscar. Tente novamente.</div>';
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
        const container = document.getElementById('clients-list');
        container.innerHTML = '<div class="no-data">Erro de conexão. Tente novamente.</div>';
    }
}

function searchContracts(query) {
    console.log('Buscando contratos:', query);
    if (query.trim() === '') {
        // Limpar timeout se existir
        clearTimeout(window.contractsSearchTimeout);
        loadContracts();
        return;
    }
    
    // Adicionar um pequeno delay para evitar muitas requisições
    clearTimeout(window.contractsSearchTimeout);
    window.contractsSearchTimeout = setTimeout(() => {
        loadContractsWithSearch(query);
    }, 300);
}

async function loadContractsWithSearch(search) {
    try {
        console.log('Fazendo busca de contratos:', search);
        
        // Mostrar indicador de carregamento
        const container = document.getElementById('contracts-list');
        container.innerHTML = '<div class="no-data">Buscando contratos...</div>';
        
        const response = await fetch(`/contracts?search=${encodeURIComponent(search)}`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            const contracts = await response.json();
            console.log('Contratos encontrados:', contracts);
            displayContracts(contracts);
        } else {
            console.error('Erro ao buscar contratos:', response.status);
            const errorData = await response.json();
            console.error('Erro detalhado:', errorData);
            container.innerHTML = '<div class="no-data">Erro ao buscar. Tente novamente.</div>';
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
        const container = document.getElementById('contracts-list');
        container.innerHTML = '<div class="no-data">Erro de conexão. Tente novamente.</div>';
    }
}

// Função para atualizar o texto de ajuda do status
function updateStatusHelpText() {
    console.log('updateStatusHelpText chamada');
    
    const autoStatus = document.getElementById('contract-auto-status');
    const expirationDate = document.getElementById('contract-expiration-date');
    const statusHelpText = document.getElementById('status-help-text');
    const statusSelect = document.getElementById('contract-status');
    
    console.log('Elementos encontrados:', {
        autoStatus: !!autoStatus,
        expirationDate: !!expirationDate,
        statusHelpText: !!statusHelpText,
        statusSelect: !!statusSelect
    });
    
    if (!autoStatus || !expirationDate || !statusHelpText || !statusSelect) {
        console.log('Alguns elementos não foram encontrados, saindo da função');
        return;
    }
    
    console.log('Status do checkbox:', autoStatus.checked);
    console.log('Valor da data:', expirationDate.value);
    
    if (autoStatus.checked && expirationDate.value) {
        console.log('Configurando status automático com data');
        statusHelpText.textContent = 'Status será atualizado automaticamente baseado na data de expiração';
        statusSelect.disabled = true;
        statusSelect.style.opacity = '0.6';
    } else if (autoStatus.checked && !expirationDate.value) {
        console.log('Configurando status automático sem data');
        statusHelpText.textContent = 'Adicione uma data de expiração para ativação automática do status';
        statusSelect.disabled = true;
        statusSelect.style.opacity = '0.6';
    } else {
        console.log('Configurando status manual');
        statusHelpText.textContent = 'Selecione o status do contrato manualmente';
        statusSelect.disabled = false;
        statusSelect.style.opacity = '1';
    }
    
    console.log('updateStatusHelpText concluída');
}

// Função para exibir notificações
/**
 * Exibe notificação toast para o usuário
 * - Tipos: success, error, info, warning
 * - Posicionamento automático
 * - Desaparece automaticamente após 5 segundos
 * - Animações suaves de entrada/saída
 * 
 * @param {string} message - Mensagem a ser exibida
 * @param {string} type - Tipo da notificação (success, error, info, warning)
 */
function showNotification(message, type = 'info') {
    // Remover notificações existentes
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Criar nova notificação
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Adicionar ao DOM
    document.body.appendChild(notification);
    
    // Mostrar notificação com animação
    requestAnimationFrame(() => {
        notification.classList.add('show');
    });
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        notification.classList.add('hide');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
    
    // Permitir fechar ao clicar
    notification.addEventListener('click', () => {
        notification.classList.add('hide');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
}

// Adicionar event listeners para o controle automático de status
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOMContentLoaded disparado');
    
    const autoStatusCheckbox = document.getElementById('contract-auto-status');
    const expirationDateInput = document.getElementById('contract-expiration-date');
    
    console.log('Elementos encontrados no DOMContentLoaded:', {
        autoStatusCheckbox: !!autoStatusCheckbox,
        expirationDateInput: !!expirationDateInput
    });
    
    if (autoStatusCheckbox) {
        console.log('Adicionando event listener para autoStatusCheckbox');
        autoStatusCheckbox.addEventListener('change', updateStatusHelpText);
    }
    
    if (expirationDateInput) {
        console.log('Adicionando event listener para expirationDateInput');
        expirationDateInput.addEventListener('change', updateStatusHelpText);
    }
    
    // Atualizar texto de ajuda inicial
    console.log('Chamando updateStatusHelpText inicial');
    updateStatusHelpText();
});

function handleFileSelect(input) {
    console.log('🔍 Debug - handleFileSelect chamada com input:', input);
    console.log('🔍 Debug - input.files:', input.files);
    
    const file = input.files[0];
    const filePreview = document.getElementById('file-preview');
    
    console.log('🔍 Debug - Arquivo selecionado:', file);
    
    if (!file) {
        console.log('🔍 Debug - Nenhum arquivo selecionado');
        currentFileUpload = null;
        filePreview.innerHTML = '';
        filePreview.classList.add('hidden');
        return;
    }
    
    console.log('🔍 Debug - Detalhes do arquivo:', {
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: file.lastModified
    });
    
    // Validar tipo de arquivo
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    console.log('🔍 Debug - Tipo do arquivo:', file.type);
    console.log('🔍 Debug - Tipos permitidos:', allowedTypes);
    
    if (!allowedTypes.includes(file.type)) {
        console.log('🔍 Debug - Tipo de arquivo não suportado:', file.type);
        showNotification('Tipo de arquivo não suportado. Use apenas PDF, JPG, JPEG, PNG ou GIF.', 'error');
        input.value = '';
        currentFileUpload = null;
        filePreview.innerHTML = '';
        filePreview.classList.add('hidden');
        return;
    }
    
    // Validar tamanho do arquivo (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB em bytes
    console.log('🔍 Debug - Tamanho do arquivo:', file.size, 'bytes');
    console.log('🔍 Debug - Tamanho máximo permitido:', maxSize, 'bytes');
    
    if (file.size > maxSize) {
        console.log('🔍 Debug - Arquivo muito grande');
        showNotification('Arquivo muito grande. Tamanho máximo permitido: 10MB.', 'error');
        input.value = '';
        currentFileUpload = null;
        filePreview.innerHTML = '';
        filePreview.classList.add('hidden');
        return;
    }
    
    // Armazenar arquivo para upload posterior
    currentFileUpload = file;
    console.log('🔍 Debug - Arquivo armazenado em currentFileUpload:', currentFileUpload);
    
    // Mostrar preview do arquivo
    filePreview.innerHTML = `
        <div class="selected-file">
            <strong>Arquivo selecionado:</strong> ${file.name}
            <br><small>Tamanho: ${(file.size / 1024 / 1024).toFixed(2)} MB</small>
            <br><small>Tipo: ${file.type}</small>
        </div>
    `;
    filePreview.classList.remove('hidden');
    
    console.log('🔍 Debug - Preview do arquivo atualizado');
    showNotification('Arquivo selecionado com sucesso!', 'success');
}
