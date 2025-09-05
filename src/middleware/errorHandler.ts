/* eslint-disable @typescript-eslint/no-unused-vars */
import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";
import { UtilLog, LogLevel } from "../utils/utilLog";
import { ZodError } from "zod";

export interface ErrorResponse {
  status: "error";
  message: string;
  details?: unknown;
  timestamp: string;
  path: string;
}

export class GlobalErrorHandler {
  // Função para gerar timestamp no formato brasileiro
  private static getBrazilianTimestamp(): string {
    const now = new Date();
    const brasilTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));

    const day = brasilTime.getDate().toString().padStart(2, "0");
    const month = (brasilTime.getMonth() + 1).toString().padStart(2, "0");
    const year = brasilTime.getFullYear();
    const hours = brasilTime.getHours().toString().padStart(2, "0");
    const minutes = brasilTime.getMinutes().toString().padStart(2, "0");
    const seconds = brasilTime.getSeconds().toString().padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }

  static handle(
    error: Error,
    req: Request,
    res: Response,
    _next: NextFunction
  ): void {
    const timestamp = GlobalErrorHandler.getBrazilianTimestamp();
    const path = req.originalUrl;

    // Se for um erro operacional conhecido (AppError)
    if (error instanceof AppError) {
      const errorResponse: ErrorResponse = {
        status: "error",
        message: error.message,
        timestamp,
        path,
      };

      UtilLog.log(
        "ERROR",
        `${error.statusCode} - ${error.message} - ${path}`,
        LogLevel.ERRO
      );

      res.status(error.statusCode).json(errorResponse);
      return;
    }

    // Se for um erro de validação do Zod
    if (error instanceof ZodError) {
      const validationErrors = error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));

      const errorResponse: ErrorResponse = {
        status: "error",
        message: "Erro de validação dos dados",
        details: validationErrors,
        timestamp,
        path,
      };

      UtilLog.log(
        "VALIDATION",
        `Erro de validação - ${path} - ${JSON.stringify(validationErrors)}`,
        LogLevel.ERRO
      );

      res.status(400).json(errorResponse);
      return;
    }

    // Erros específicos do Prisma
    if (error.name === "PrismaClientKnownRequestError") {
      GlobalErrorHandler.handlePrismaError(error as unknown as { code: string; message: string }, req, res);
      return;
    }

    // Erro não tratado - log completo para debug
    UtilLog.log(
      "UNHANDLED_ERROR",
      `Erro não tratado: ${error.message}\nStack: ${error.stack}`,
      LogLevel.ERRO
    );

    const errorResponse: ErrorResponse = {
      status: "error",
      message: "Erro interno do servidor",
      timestamp,
      path,
    };

    res.status(500).json(errorResponse);
  }

  private static handlePrismaError(
    error: { code: string; message: string },
    req: Request,
    res: Response
  ): void {
    const timestamp = GlobalErrorHandler.getBrazilianTimestamp();
    const path = req.originalUrl;
    let message = "Erro no banco de dados";
    let statusCode = 500;

    // P2002: Unique constraint violation
    if (error.code === "P2002") {
      message = "Já existe um registro com essas informações";
      statusCode = 409;
    }
    // P2025: Record not found
    else if (error.code === "P2025") {
      message = "Registro não encontrado";
      statusCode = 404;
    }
    // P2003: Foreign key constraint violation
    else if (error.code === "P2003") {
      message = "Erro de relacionamento entre dados";
      statusCode = 400;
    }

    const errorResponse: ErrorResponse = {
      status: "error",
      message,
      timestamp,
      path,
    };

    UtilLog.log(
      "PRISMA_ERROR",
      `${error.code} - ${message} - ${path}`,
      LogLevel.ERRO
    );

    res.status(statusCode).json(errorResponse);
  }

  // Middleware para capturar erros assíncronos
  static asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) {
    return (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }

  // Handler para rotas não encontradas
  static notFoundHandler(req: Request, res: Response): void {
    const errorResponse: ErrorResponse = {
      status: "error",
      message: `Rota ${req.method} ${req.originalUrl} não encontrada`,
      timestamp: GlobalErrorHandler.getBrazilianTimestamp(),
      path: req.originalUrl,
    };

    UtilLog.log(
      "NOT_FOUND",
      `Rota não encontrada: ${req.method} ${req.originalUrl}`,
      LogLevel.AVISO
    );

    res.status(404).json(errorResponse);
  }

  // Handler para erros não capturados
  static handleUncaughtException(): void {
    process.on("uncaughtException", (error: Error) => {
      UtilLog.log(
        "UNCAUGHT_EXCEPTION",
        `Exceção não capturada: ${error.message}\nStack: ${error.stack}`,
        LogLevel.ERRO
      );
      process.exit(1);
    });

    process.on("unhandledRejection", (reason: unknown, promise: Promise<unknown>) => {
      UtilLog.log(
        "UNHANDLED_REJECTION",
        `Promise rejeitada não tratada: ${reason}\nPromise: ${promise}`,
        LogLevel.ERRO
      );
      process.exit(1);
    });
  }
}
