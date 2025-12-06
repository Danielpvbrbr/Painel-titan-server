const express = require('express');
const cors = require('cors');
const path = require('path');
// Certifique-se de que estes imports estejam apontando corretamente para seus arquivos de lógica
const db = require('./db');
const { login } = require('./view/auth');
const { syncData, getData, getStats, getUsers } = require('./view/sync');

const PORT = 8001;
const app = express();

// Configurações do Middleware
app.use(cors());
// Limite de 10mb para payload JSON (necessário para sincronizar dados e templates)
app.use(express.json({ limit: '10mb' }));

// Caminho para os arquivos estáticos (Painel Web)
const distPath = path.join(__dirname, '..', 'dist');

// =================================================================
// 1. ROTAS DE AUTENTICAÇÃO
// =================================================================
app.post('/login', async (req, res) => {
    // Rota usada pelo Electron App para autenticar o usuário
    await login(req, res, db);
});

// =================================================================
// 2. ROTAS DE SINCRONIZAÇÃO E DADOS (Usadas pelo Electron App)
// =================================================================

// Sincronizar dados do Electron App (enviar contas, templates, settings para o servidor)
app.post('/api/sync-data', async (req, res) => {
    await syncData(req, res, db);
});

// =================================================================
// 3. ROTAS DO PAINEL WEB (Usadas pelo Navegador)
// =================================================================

// Buscar dados de um usuário (para o painel web)
app.get('/api/get-data/:usuario', async (req, res) => {
    await getData(req, res, db);
});

// Buscar dados de um usuário (para o painel web)
app.get('/api/get-users', async (req, res) => {
    await getUsers(req, res, db);
});

// Obter estatísticas do servidor/usuário
app.get('/api/stats/:usuario', async (req, res) => {
    await getStats(req, res, db);
});

// ============= ROTAS ESTÁTICAS =============
// Serve os arquivos do painel web (como CSS, JS, etc.)
app.use(express.static(distPath));

// Garante que o acesso a /painel carregue o frontend (index.html)
app.get('/admin-panel', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

// Inicia o servidor
app.listen(PORT, '0.0.0.0', () => {
    console.log('='.repeat(50));
    console.log(`Servidor Titan rodando na porta ${PORT}!`);
    console.log(`Endpoint de Login/Sync: http://localhost:${PORT}`);
    console.log(`Painel Web: http://localhost:${PORT}/painel`);
    console.log('='.repeat(50));
});