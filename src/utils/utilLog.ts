export enum LogLevel {
  INFO = "INFO",
  AVISO = "AVISO",
  ERRO = "ERRO",
  SUCESSO = "SUCESSO",
}

export class UtilLog {
  // Cores ANSI para logs bonitos
  private static colors = {
    INFO: "\x1b[36m",     // Cyan
    AVISO: "\x1b[33m",    // Yellow
    ERRO: "\x1b[31m",     // Red
    SUCESSO: "\x1b[32m",  // Green
    TIMESTAMP: "\x1b[35m", // Magenta
    RESET: "\x1b[0m",     // Reset
    BOLD: "\x1b[1m",      // Bold
  };

  // Emojis para cada nível
  private static emojis = {
    INFO: "ℹ️",
    AVISO: "⚠️",
    ERRO: "❌",
    SUCESSO: "✅",
  };

  static log(
    correlationId: string,
    message: string | object,
    level: LogLevel = LogLevel.INFO
  ): void {
    const timestamp = UtilLog.getTimestamp();
    const formattedMsg = typeof message === "string" ? message : JSON.stringify(message);

    // Formato: emoji [data/hora colorida] mensagem
    const emoji = this.emojis[level];
    const coloredTimestamp = `${this.colors.TIMESTAMP}${this.colors.BOLD}[${timestamp}]${this.colors.RESET}`;
    const coloredMessage = `${this.colors[level]}${formattedMsg}${this.colors.RESET}`;

    const logMessage = `${emoji}  - ${coloredTimestamp}: ${coloredMessage}`;

    switch (level) {
      case LogLevel.ERRO:
        console.error(logMessage);
        break;
      case LogLevel.AVISO:
        console.warn(logMessage);
        break;
      default:
        console.log(logMessage);
    }
  }

  // Métodos mais fáceis de usar
  static info(message: string | object): void {
    this.log("", message, LogLevel.INFO);
  }

  static aviso(message: string | object): void {
    this.log("", message, LogLevel.AVISO);
  }

  static erro(message: string | object): void {
    this.log("", message, LogLevel.ERRO);
  }

  static sucesso(message: string | object): void {
    this.log("", message, LogLevel.SUCESSO);
  }

  private static getTimestamp(): string {
    const now = new Date();

    // Configurar para o fuso horário do Brasil (UTC-3)
    const brasilTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));

    const day = brasilTime.getDate().toString().padStart(2, "0");
    const month = (brasilTime.getMonth() + 1).toString().padStart(2, "0");
    const year = brasilTime.getFullYear();
    const hours = brasilTime.getHours().toString().padStart(2, "0");
    const minutes = brasilTime.getMinutes().toString().padStart(2, "0");
    const seconds = brasilTime.getSeconds().toString().padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }
}
