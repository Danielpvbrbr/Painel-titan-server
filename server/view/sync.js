// view/sync.js - CORRIGIDO
const log = require('electron-log');

/**
 * Lida com a rota POST /api/sync-data.
 * Recebe dados do Electron App e atualiza/insere no banco de dados.
 */
async function syncData(req, res, db) {
    const {
        userId,
        deviceId,
        accounts,
        globalSettings,
        serverSettings,
        buildTemplates,
        recruitTemplates
    } = req.body;

    const NOME_USUARIO = userId; // userId vem como NOME (ex: 'teste')

    if (!NOME_USUARIO) {
        log.error('[SYNC] Tentativa de sincronização sem userId.');
        return res.status(400).json({
            success: false,
            message: 'Dados de sincronização incompletos (userId ausente).'
        });
    }

    log.info(`[SYNC] Iniciando sincronização para usuário: ${NOME_USUARIO}`);
    log.info(`[SYNC] Contas recebidas: ${accounts ? Object.keys(accounts).length : 0}`);

    let contasAtualizadas = 0;
    let logStatus = 'sucesso';
    let logMensagem = 'Sincronização concluída.';
    let user = null; // DECLARAR AQUI para ser acessível no finally

    try {
        // 1. Buscar o usuário pelo NOME e obter o ID numérico
        user = await db.getAsync(
            'SELECT ID_USUARIO, NOME_USUARIO FROM usuario WHERE NOME_USUARIO = ? AND STATUS = ?',
            [NOME_USUARIO, 'ativo']
        );

        if (!user) {
            log.warn(`[SYNC] Usuário ${NOME_USUARIO} não encontrado ou inativo.`);
            return res.status(401).json({
                success: false,
                message: 'Usuário inválido ou inativo. A sincronização falhou.'
            });
        }

        const ID_USUARIO = user.ID_USUARIO; // Agora temos o ID numérico correto
        log.info(`[SYNC] Usuário encontrado: ${user.NOME_USUARIO} (ID: ${ID_USUARIO})`);


        // 2. Atualizar DEVICE_ID do Usuário (se vier)
        if (deviceId) {
            await db.runAsync(
                'UPDATE usuario SET DEVICE_ID = ? WHERE ID_USUARIO = ?',
                [deviceId, ID_USUARIO]
            );
            log.info(`[SYNC] Device ID atualizado para ${ID_USUARIO}`);
        }

        // 3. Sincronizar Contas do Jogo
        if (accounts && typeof accounts === 'object') {
            const accountArray = Object.values(accounts);
            log.info(`[SYNC] Processando ${accountArray.length} contas...`);

            if (accountArray.length > 0) {
                const updateSql = `
                    INSERT INTO contas_jogo (
                        ID_USUARIO, CONTA_ID, USUARIO_JOGO, SERVIDOR, 
                        ULTIMA_ATUALIZACAO, STATUS, PONTOS, NUMERO_ALDEIAS, 
                        TOTAL_RECURSOS, DADOS_COMPLETOS
                    )
                    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?, ?, ?, ?)
                    ON CONFLICT(CONTA_ID) DO UPDATE SET
                        USUARIO_JOGO = excluded.USUARIO_JOGO,
                        SERVIDOR = excluded.SERVIDOR,
                        ULTIMA_ATUALIZACAO = CURRENT_TIMESTAMP,
                        STATUS = excluded.STATUS,
                        PONTOS = excluded.PONTOS,
                        NUMERO_ALDEIAS = excluded.NUMERO_ALDEIAS,
                        TOTAL_RECURSOS = excluded.TOTAL_RECURSOS,
                        DADOS_COMPLETOS = excluded.DADOS_COMPLETOS
                `;

                for (const conta of accountArray) {
                    try {
                        // MAPEAMENTO CORRETO DOS CAMPOS DO ELECTRON
                        const CONTA_ID = conta.id; // O Electron usa 'id' como chave única
                        const USUARIO_JOGO = conta.usuario || conta.username || 'N/A';
                        const SERVIDOR = conta.servidor || conta.server || 'N/A';

                        // Calcular pontos (se disponível)
                        const PONTOS = conta.pontos?.valor
                            ? parseInt(conta.pontos.valor.replace(/\./g, '')) || 0
                            : 0;

                        // Calcular número de aldeias (se disponível)
                        const NUMERO_ALDEIAS = 1; // Padrão, ajuste se tiver essa info

                        // Calcular total de recursos
                        const TOTAL_RECURSOS = conta.recursos
                            ? (parseInt(conta.recursos.wood || 0) +
                                parseInt(conta.recursos.stone || 0) +
                                parseInt(conta.recursos.iron || 0))
                            : 0;

                        // Status da conta
                        const STATUS = conta.conectado ? 'online' : 'offline';

                        const params = [
                            ID_USUARIO,
                            CONTA_ID,
                            USUARIO_JOGO,
                            SERVIDOR,
                            STATUS,
                            PONTOS,
                            NUMERO_ALDEIAS,
                            TOTAL_RECURSOS,
                            JSON.stringify(conta) // Salva o objeto completo
                        ];

                        await db.runAsync(updateSql, params);
                        contasAtualizadas++;

                        log.debug(`[SYNC] Conta ${CONTA_ID} (${USUARIO_JOGO}@${SERVIDOR}) atualizada.`);
                    } catch (accountError) {
                        log.error(`[SYNC] Erro ao processar conta ${conta.id}:`, accountError.message);
                    }
                }
            }
        }

        // 4. Sincronizar Configurações
        const configSql = `
            INSERT INTO configuracoes (ID_USUARIO, GLOBAL_SETTINGS, BUILD_TEMPLATES, RECRUIT_TEMPLATES)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(ID_USUARIO) DO UPDATE SET
                GLOBAL_SETTINGS = excluded.GLOBAL_SETTINGS,
                BUILD_TEMPLATES = excluded.BUILD_TEMPLATES,
                RECRUIT_TEMPLATES = excluded.RECRUIT_TEMPLATES
        `;

        // Monta o objeto de configurações globais completo
        const fullGlobalSettings = {
            globalConcurrencyLevel: globalSettings?.globalConcurrencyLevel || 3,
            serverSettings: serverSettings || {},
            _defaultServerSettings: globalSettings?._defaultServerSettings || {
                enabled: true,
                monitorIntervalMinutes: 5
            }
        };

        const globalSettingsStr = JSON.stringify(fullGlobalSettings);
        const buildTemplatesStr = JSON.stringify(buildTemplates || {});
        const recruitTemplatesStr = JSON.stringify(recruitTemplates || {});

        await db.runAsync(configSql, [
            ID_USUARIO,
            globalSettingsStr,
            buildTemplatesStr,
            recruitTemplatesStr
        ]);

        log.info(`[SYNC] Configurações sincronizadas para ${NOME_USUARIO} (ID: ${ID_USUARIO}).`);
        log.info(`[SYNC] Sincronização completa: ${contasAtualizadas} contas atualizadas.`);

    } catch (error) {
        logStatus = 'erro';
        logMensagem = `Erro ao processar dados: ${error.message}`;
        log.error(`[SYNC] Erro crítico de sincronização para ${NOME_USUARIO}:`, error.message);
        log.error(`[SYNC] Stack:`, error.stack);
    } finally {
        // 5. Registrar Log de Sincronização
        // IMPORTANTE: Usar o ID_USUARIO numérico obtido do SELECT
        if (user && user.ID_USUARIO) {
            try {
                await db.runAsync(`
                    INSERT INTO log_sincronizacao (ID_USUARIO, TOTAL_CONTAS, STATUS, MENSAGEM)
                    VALUES (?, ?, ?, ?)
                `, [user.ID_USUARIO, contasAtualizadas, logStatus, logMensagem]);
                log.info(`[SYNC] Log registrado para ID_USUARIO: ${user.ID_USUARIO}`);
            } catch (logError) {
                log.error('[SYNC] Erro ao gravar log de sincronização:', logError.message);
            }
        }
    }

    if (logStatus === 'erro') {
        return res.status(500).json({
            success: false,
            message: `Falha na sincronização. ${logMensagem}`
        });
    }

    // Resposta de sucesso
    return res.status(200).json({
        success: true,
        message: `Dados sincronizados com sucesso. ${contasAtualizadas} contas atualizadas.`,
        contasAtualizadas
    });
}

/**
 * Lida com a rota GET /api/get-data/:usuario.
 * Retorna todos os dados de contas e configurações de um usuário.
 */
async function getData(req, res, db) {

    log.info(`[GET_USES] Requisição de dados de usuárioS`);

    try {
        // 1. Buscar o ID e EXP do usuário
        const user = await db.getAsync('SELECT * FROM usuario');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: `nenhum dado encontrado.`
            });
        }
        const ID_USUARIO = user.ID_USUARIO;

        // 2. Buscar contas do jogo
        const contas = await db.allAsync(
            'SELECT * FROM contas_jogo WHERE ID_USUARIO = ? ORDER BY SERVIDOR, USUARIO_JOGO',
            [ID_USUARIO]
        );

        // 3. Buscar configurações
        const config = await db.getAsync(
            'SELECT * FROM configuracoes WHERE ID_USUARIO = ?',
            [ID_USUARIO]
        );

        res.json({
            success: true,
            message: `Dados de ${NOME_USUARIO} encontrados.`,
            data: {
                user: user,
                contas: contas,
                config: config
            }
        });

    } catch (error) {
        log.error(`[GET_DATA] Erro ao buscar lista usuarios`, error.message);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor ao buscar dados.'
        });
    }
}

async function getUsers(req, res, db) {
    const NOME_USUARIO = req.params.usuario;

    log.info(`[GET_DATA] Requisição de dados para o usuário: ${NOME_USUARIO}`);

    if (!NOME_USUARIO) {
        return res.status(400).json({
            success: false,
            message: 'Nome de usuário é obrigatório.'
        });
    }

    try {
        // 1. Buscar o ID e EXP do usuário
        const user = await db.getAsync(
            'SELECT ID_USUARIO, EXP FROM usuario WHERE NOME_USUARIO = ?',
            [NOME_USUARIO]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: `Usuário '${NOME_USUARIO}' não encontrado.`
            });
        }
        const ID_USUARIO = user.ID_USUARIO;

        // 2. Buscar contas do jogo
        const contas = await db.allAsync(
            'SELECT * FROM contas_jogo WHERE ID_USUARIO = ? ORDER BY SERVIDOR, USUARIO_JOGO',
            [ID_USUARIO]
        );

        // 3. Buscar configurações
        const config = await db.getAsync(
            'SELECT * FROM configuracoes WHERE ID_USUARIO = ?',
            [ID_USUARIO]
        );

        // 4. Transformar dados para o formato do Electron
        const accountsMap = {};
        contas.forEach(c => {
            try {
                const dadosCompletos = JSON.parse(c.DADOS_COMPLETOS || '{}');

                accountsMap[c.CONTA_ID] = {
                    id: c.CONTA_ID,
                    usuario: c.USUARIO_JOGO,
                    servidor: c.SERVIDOR,
                    status: c.STATUS,
                    conectado: c.STATUS === 'online',
                    pontos: { valor: c.PONTOS.toString() },
                    recursos: dadosCompletos.recursos || { wood: 0, stone: 0, iron: 0 },
                    populacao: dadosCompletos.populacao || { atual: 0, maxima: 0 },
                    unidades: dadosCompletos.unidades || {},
                    incomings: dadosCompletos.incomings || '0',
                    lastUpdateTime: c.ULTIMA_ATUALIZACAO,
                    // Preserva outros campos se existirem
                    ...dadosCompletos
                };
            } catch (parseErr) {
                log.error(`[GET_DATA] Erro ao parsear conta ${c.CONTA_ID}:`, parseErr.message);
            }
        });

        const configData = {
            GLOBAL_SETTINGS: '{}',
            BUILD_TEMPLATES: '{}',
            RECRUIT_TEMPLATES: '{}'
        };

        if (config) {
            configData.GLOBAL_SETTINGS = config.GLOBAL_SETTINGS || '{}';
            configData.BUILD_TEMPLATES = config.BUILD_TEMPLATES || '{}';
            configData.RECRUIT_TEMPLATES = config.RECRUIT_TEMPLATES || '{}';
        }

        const settingsData = JSON.parse(configData.GLOBAL_SETTINGS);

        res.json({
            success: true,
            message: `Dados de ${NOME_USUARIO} encontrados.`,
            data: {
                userId: ID_USUARIO,
                EXP: user.EXP,
                globalSettings: settingsData,
                accounts: accountsMap,
                buildTemplates: JSON.parse(configData.BUILD_TEMPLATES),
                recruitTemplates: JSON.parse(configData.RECRUIT_TEMPLATES)
            }
        });

    } catch (error) {
        log.error(`[GET_DATA] Erro ao buscar dados para ${NOME_USUARIO}:`, error.message);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor ao buscar dados.'
        });
    }
}
/**
 * Lida com a rota GET /api/stats/:usuario.
 */
async function getStats(req, res, db) {
    const NOME_USUARIO = req.params.usuario;
    log.info(`[GET_STATS] Requisição de estatísticas para: ${NOME_USUARIO}`);

    if (!NOME_USUARIO) {
        return res.status(400).json({
            success: false,
            message: 'Nome de usuário é obrigatório.'
        });
    }

    try {
        const user = await db.getAsync(
            'SELECT ID_USUARIO, EXP FROM usuario WHERE NOME_USUARIO = ?',
            [NOME_USUARIO]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: `Usuário '${NOME_USUARIO}' não encontrado.`
            });
        }

        const ID_USUARIO = user.ID_USUARIO;

        const stats = await db.getAsync(`
            SELECT
                COUNT(ID_CONTA) AS totalAccounts,
                SUM(PONTOS) AS totalPoints,
                SUM(NUMERO_ALDEIAS) AS totalVillages,
                SUM(TOTAL_RECURSOS) AS totalResources,
                COUNT(CASE WHEN STATUS = 'online' THEN 1 END) AS accountsOnline,
                COUNT(CASE WHEN STATUS = 'offline' THEN 1 END) AS accountsOffline,
                COUNT(DISTINCT SERVIDOR) AS activeServers
            FROM contas_jogo
            WHERE ID_USUARIO = ?
        `, [ID_USUARIO]);

        const ultimoLog = await db.getAsync(`
            SELECT DATA_SINCRONIZACAO, STATUS
            FROM log_sincronizacao
            WHERE ID_USUARIO = ?
            ORDER BY DATA_SINCRONIZACAO DESC
            LIMIT 1
        `, [ID_USUARIO]);

        res.json({
            success: true,
            message: `Estatísticas de ${NOME_USUARIO} encontradas.`,
            stats: {
                EXP: user.EXP,
                totalAccounts: stats.totalAccounts || 0,
                totalPoints: stats.totalPoints || 0,
                totalVillages: stats.totalVillages || 0,
                totalResources: stats.totalResources || 0,
                accountsOnline: stats.accountsOnline || 0,
                accountsOffline: stats.accountsOffline || 0,
                activeServers: stats.activeServers || 0,
                lastSync: ultimoLog ? ultimoLog.DATA_SINCRONIZACAO : null
            }
        });

    } catch (error) {
        log.error(`[GET_STATS] Erro:`, error.message);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor.'
        });
    }
}

module.exports = {
    syncData,
    getData,
    getUsers,
    getStats
};