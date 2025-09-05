import { Pool, PoolClient } from "pg";
import { UtilLog } from "../utils/utilLog";

export abstract class PostgresConnection {
  static pool: Pool | undefined;

  static async getConnection(): Promise<PoolClient | undefined> {
    if (!PostgresConnection.pool) {
      UtilLog.erro("Pool PostgreSQL não foi inicializado.");
      return undefined;
    }
    try {
      const client = await PostgresConnection.pool.connect();
      return client;
    } catch (error) {
      UtilLog.erro(`Erro ao conectar ao pool: ${error}`);
      return undefined;
    }
  }

  static async closeConnection(client: PoolClient | undefined): Promise<void> {
    if (client) {
      client.release();
      UtilLog.sucesso("Conexão liberada.");
    }
  }
}
