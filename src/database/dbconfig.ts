export default {
  connectionString: process.env.DATABASE_URL,
  max: 200, // Limite de conexões
  statement_timeout: 5000, // Timeout de instruções em milissegundos
  idleTimeoutMillis: 30000, // Tempo de espera ocioso antes de fechar a conexão
  connectionTimeoutMillis: 10000, // Tempo máximo para esperar uma nova conexão
};
