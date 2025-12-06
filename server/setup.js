const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Caminho do banco de dados
const DB_PATH = path.join(__dirname, 'titan.sqlite');
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite.');
        
        // Garante que o banco de dados está em modo foreign key (necessário para relacionamentos)
        db.run("PRAGMA foreign_keys = ON;");
        
        // Executa a criação de todas as tabelas
        createTables();
    }
});

function createTables() {
    db.exec(`
        -- Tabela principal de Usuários (Chave estrangeira para contas_jogo e logs)
        CREATE TABLE IF NOT EXISTS usuario (
            ID_USUARIO INTEGER PRIMARY KEY AUTOINCREMENT,
            NOME_USUARIO TEXT NOT NULL UNIQUE,
            SENHA_HASH TEXT NOT NULL,
            DEVICE_ID TEXT,
            EXP DATETIME,
            STATUS TEXT DEFAULT 'ativo'
        );

        -- Tabela para armazenar dados das contas do jogo
        CREATE TABLE IF NOT EXISTS contas_jogo (
            ID_CONTA INTEGER PRIMARY KEY AUTOINCREMENT,
            ID_USUARIO INTEGER NOT NULL,
            CONTA_ID TEXT NOT NULL, -- Chave única composta (usuario_jogo + servidor)
            USUARIO_JOGO TEXT NOT NULL,
            SERVIDOR TEXT NOT NULL,
            ULTIMA_ATUALIZACAO DATETIME DEFAULT CURRENT_TIMESTAMP,
            STATUS TEXT DEFAULT 'offline',
            PONTOS INTEGER DEFAULT 0,
            NUMERO_ALDEIAS INTEGER DEFAULT 0,
            TOTAL_RECURSOS INTEGER DEFAULT 0,
            DADOS_COMPLETOS TEXT, -- JSON com dados brutos ou complexos (ex: templates, settings)
            FOREIGN KEY (ID_USUARIO) REFERENCES usuario(ID_USUARIO) ON DELETE CASCADE,
            UNIQUE(CONTA_ID)
        );

        -- Tabela para logs de sincronização
        CREATE TABLE IF NOT EXISTS log_sincronizacao (
            ID_LOG INTEGER PRIMARY KEY AUTOINCREMENT,
            ID_USUARIO INTEGER NOT NULL,
            DATA_SINCRONIZACAO DATETIME DEFAULT CURRENT_TIMESTAMP,
            TOTAL_CONTAS INTEGER DEFAULT 0,
            STATUS TEXT DEFAULT 'sucesso',
            MENSAGEM TEXT,
            FOREIGN KEY (ID_USUARIO) REFERENCES usuario(ID_USUARIO) ON DELETE CASCADE
        );

        -- Tabela para armazenar as configurações (settings e templates) por usuário
        CREATE TABLE IF NOT EXISTS configuracoes (
            ID_USUARIO INTEGER PRIMARY KEY,
            GLOBAL_SETTINGS TEXT, -- JSON para currentSettings.globalConcurrencyLevel e serverSettings
            BUILD_TEMPLATES TEXT, -- JSON para os templates de build
            RECRUIT_TEMPLATES TEXT, -- JSON para os templates de recrutamento
            FOREIGN KEY (ID_USUARIO) REFERENCES usuario(ID_USUARIO) ON DELETE CASCADE
        );

        -- Índices para performance
        CREATE INDEX IF NOT EXISTS idx_contas_usuario ON contas_jogo(ID_USUARIO);
        CREATE INDEX IF NOT EXISTS idx_contas_servidor ON contas_jogo(SERVIDOR);
        CREATE INDEX IF NOT EXISTS idx_logs_usuario ON log_sincronizacao(ID_USUARIO);
        
        -- Inserção de um usuário padrão para testes (se não existir)
        INSERT OR IGNORE INTO usuario (NOME_USUARIO, SENHA_HASH, EXP) 
        VALUES ('teste', 'hash_teste', datetime('now', '+1 year'));

    `, (err) => {
        if (err) {
            console.error("Erro ao criar tabelas:", err.message);
        } else {
            console.log("Todas as tabelas foram criadas/verificadas. Usuário de teste garantido.");
        }
    });
}

// Funções utilitárias de DB
db.getAsync = function(sql, params) {
    return new Promise((resolve, reject) => {
        this.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

db.runAsync = function(sql, params) {
    return new Promise((resolve, reject) => {
        this.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve(this.lastID); // Retorna o ID da última linha inserida
        });
    });
};

db.allAsync = function(sql, params) {
    return new Promise((resolve, reject) => {
        this.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

module.exports = db;