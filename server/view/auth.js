// view/auth.js (CORRIGIDO)
// Lógica de Autenticação do Usuário

async function login(req, res, db) {
    // Captura as chaves que REALMENTE estão vindo do seu cliente
    const { user, pass, deviceId } = req.body; 

    if (!user || !pass) {
        // Agora verifica 'user' e 'pass'
        return res.status(400).json({ 
            sucesso: false,
            mensagem: 'Nome de usuário (user) e senha (pass) são obrigatórios.'
        });
    }

    // A partir daqui, use 'user' e 'pass' no lugar de NOME_USUARIO e SENHA_HASH
    
    // Consulta SQL:
    const sql = `
        SELECT
            ID_USUARIO,
            NOME_USUARIO,
            SENHA_HASH,
            EXP
        FROM usuario
        WHERE NOME_USUARIO = ? AND STATUS = 'ativo'
    `;

    try {
        const usuario = await db.getAsync(sql, [user]); // Usa 'user' aqui

        if (!usuario) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Usuário não encontrado ou inativo.'
            });
        }

        // --- VERIFICAÇÃO DA SENHA (HASH) ---
        // Compara a senha enviada ('pass') com a hash armazenada (usuario.SENHA_HASH)
        if (usuario.SENHA_HASH !== pass) { // Usa 'pass' aqui
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Credenciais inválidas.'
            });
        }
        // ... (restante da lógica de EXP e retorno de sucesso) ...
        
        // Se houver DEVICE_ID na requisição, atualize no DB
        if (deviceId) {
             db.runAsync(`UPDATE usuario SET DEVICE_ID = ? WHERE ID_USUARIO = ?`, [deviceId, usuario.ID_USUARIO]).catch(e => console.error("Erro ao atualizar DEVICE_ID:", e.message));
        }

        res.json({
            sucesso: true,
            mensagem: 'Login realizado com sucesso.',
            dados: {
                ID_USUARIO: usuario.ID_USUARIO,
                NOME_USUARIO: usuario.NOME_USUARIO,
                EXP: usuario.EXP
            }
        });

    } catch (error) {
        console.error('Erro no login:', error.message);
        res.status(500).json({
            sucesso: false,
            mensagem: 'Erro interno do servidor durante o login.'
        });
    }
}

module.exports = {
    login
};