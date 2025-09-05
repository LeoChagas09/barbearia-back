import { Pool } from "pg";
import express from "express";
import cors from "cors";
import "dotenv/config";
import { LogLevel, UtilLog } from "./utils/utilLog";
import { PostgresConnection } from "./database/PGConnection";
import dbconfig from "./database/dbconfig";
import { router } from "./routes";
import { GlobalErrorHandler } from "./middleware/errorHandler";

const app = express();
const PORT = process.env.PORT || 3333;

// Configurar handlers para erros não capturados
GlobalErrorHandler.handleUncaughtException();

async function init(){
  try {
    UtilLog.log("DB", "Aguarde, criando conexão...", LogLevel.INFO);
    PostgresConnection.pool = new Pool(dbconfig);
    UtilLog.log("DB", "Conexão com o banco criada com sucesso.", LogLevel.SUCESSO);
  } catch (error) {
    UtilLog.log("DB", `Erro ao criar conexão do PostgreSQL: ${error}`, LogLevel.ERRO);
    process.exit(1);
  }
}

// Middlewares
app.use(cors()); // Habilita o CORS para todas as origens
app.use(express.json()); // Habilita o parsing de JSON no corpo das requisições

// Rotas
app.use(router); // Usa o agregador de rotas

// Middleware para rotas não encontradas (deve vir antes do middleware de erro)
app.use(GlobalErrorHandler.notFoundHandler);

// Middleware global de tratamento de erros (deve ser o último)
app.use(GlobalErrorHandler.handle);

app.listen(PORT, () => {
  UtilLog.info(`🚀 Servidor iniciado na porta ${PORT}`);
  init();
});
