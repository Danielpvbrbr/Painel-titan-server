// db.js (Ajustado para better-sqlite3)

const Database = require('better-sqlite3');
// Você pode usar o path para consistência, mas neste exemplo simples, mantemos direto
// const path = require('path');
// const DB_PATH = path.join(__dirname, 'titan.sqlite');

const db = new Database('./titan.sqlite', { verbose: console.log }); // Adicionei { verbose: console.log } para ver o log das queries, opcional

// 1. Habilitar FK (boas práticas)
db.exec('PRAGMA foreign_keys = ON;');

// 2. Criação de tabelas (mantida síncrona, mais seguro com better-sqlite3)
// db.exec(`
//     -- Tabela principal de Usuários
//     CREATE TABLE IF NOT EXISTS usuario (
//         ID_USUARIO INTEGER PRIMARY KEY AUTOINCREMENT,
//         NOME_USUARIO TEXT NOT NULL UNIQUE,
//         SENHA_HASH TEXT NOT NULL,
//         DEVICE_ID TEXT,
//         EXP DATETIME,
//         STATUS TEXT DEFAULT 'ativo'
//     );

//     -- Tabela para armazenar dados das contas do jogo
//     CREATE TABLE IF NOT EXISTS contas_jogo (
//         ID_CONTA INTEGER PRIMARY KEY AUTOINCREMENT,
//         ID_USUARIO INTEGER NOT NULL,
//         CONTA_ID TEXT NOT NULL,
//         USUARIO_JOGO TEXT NOT NULL,
//         SERVIDOR TEXT NOT NULL,
//         ULTIMA_ATUALIZACAO DATETIME DEFAULT CURRENT_TIMESTAMP,
//         STATUS TEXT DEFAULT 'offline',
//         PONTOS INTEGER DEFAULT 0,
//         NUMERO_ALDEIAS INTEGER DEFAULT 0,
//         TOTAL_RECURSOS INTEGER DEFAULT 0,
//         DADOS_COMPLETOS TEXT,
//         FOREIGN KEY (ID_USUARIO) REFERENCES usuario(ID_USUARIO) ON DELETE CASCADE,
//         UNIQUE(CONTA_ID)
//     );

//     -- Tabela para logs de sincronização
//     CREATE TABLE IF NOT EXISTS log_sincronizacao (
//         ID_LOG INTEGER PRIMARY KEY AUTOINCREMENT,
//         ID_USUARIO INTEGER NOT NULL,
//         DATA_SINCRONIZACAO DATETIME DEFAULT CURRENT_TIMESTAMP,
//         TOTAL_CONTAS INTEGER DEFAULT 0,
//         STATUS TEXT DEFAULT 'sucesso',
//         MENSAGEM TEXT,
//         FOREIGN KEY (ID_USUARIO) REFERENCES usuario(ID_USUARIO) ON DELETE CASCADE
//     );

//     -- Tabela para armazenar as configurações
//     CREATE TABLE IF NOT EXISTS configuracoes (
//         ID_USUARIO INTEGER PRIMARY KEY,
//         GLOBAL_SETTINGS TEXT,
//         BUILD_TEMPLATES TEXT,
//         RECRUIT_TEMPLATES TEXT,
//         FOREIGN KEY (ID_USUARIO) REFERENCES usuario(ID_USUARIO) ON DELETE CASCADE
//     );

//     -- Índices para performance
//     CREATE INDEX IF NOT EXISTS idx_contas_usuario ON contas_jogo(ID_USUARIO);
//     CREATE INDEX IF NOT EXISTS idx_contas_servidor ON contas_jogo(SERVIDOR);
//     CREATE INDEX IF NOT EXISTS idx_logs_usuario ON log_sincronizacao(ID_USUARIO);
    
//     -- Inserção de um usuário padrão para testes (se não existir)
//     INSERT OR IGNORE INTO usuario (NOME_USUARIO, SENHA_HASH, EXP) 
//     VALUES ('teste', 'hash_teste', datetime('now', '+1 year'));
// `);
// console.log("Todas as tabelas foram criadas/verificadas. Usuário de teste garantido.");


// =================================================================
// 3. FUNÇÕES UTILITÁRIAS ASSÍNCRONAS (MOCK/Wrapper)
//    Isso re-cria a interface .getAsync(), .runAsync(), .allAsync()
//    que seus arquivos 'view' esperam, mas usa a API síncrona
//    do better-sqlite3 internamente.
// =================================================================

// Simula db.getAsync(sql, params)
db.getAsync = async function(sql, params) {
    // db.prepare().get() retorna um único objeto ou undefined
    return this.prepare(sql).get(params);
};

// Simula db.runAsync(sql, params)
db.runAsync = async function(sql, params) {
    // db.prepare().run() retorna { changes, lastInsertRowid }
    const result = this.prepare(sql).run(params);
    return result.lastInsertRowid; // Retorna o lastID, conforme sua implementação original
};

// Simula db.allAsync(sql, params)
db.allAsync = async function(sql, params) {
    // db.prepare().all() retorna um array de objetos
    return this.prepare(sql).all(params);
};

module.exports = db;