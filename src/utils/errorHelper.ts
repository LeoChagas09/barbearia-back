/* eslint-disable @typescript-eslint/no-explicit-any */
// src/utils/errorHelper.ts
import { ZodError } from "zod";
import { UtilLog } from "./utilLog";

export function handleError(
  msg: string,
  error: unknown,
): { status: "error"; message: string } {
  let message = msg;

  if (error instanceof ZodError) {
    const issues = error.issues.map(issue => {
      if (issue.message === "Campo obrigatório") {
        return `O campo ${issue.path.join(".")} é obrigatório`;
      }
      return issue.message;
    });
    message += " - " + issues.join(" | ");
  } else if (typeof error === "object" && error && "code" in error) {
    // Prisma error
    const code = (error as any).code;
    switch (code) {
      case "P2000":
        message += " Tamanho máximo do campo excedido.";
        break;
      case "P2002":
        message += " Já existe um registro com este valor.";
        break;
      case "P2025":
        message += " Registro não encontrado.";
        break;
      default:
        message += " " + ((error as any).message || "Erro desconhecido.");
    }
  } else if (error instanceof Error) {
    message += " " + error.message;
  }

  message += " " + error;

  UtilLog.erro(`${message}`);
  return { status: "error", message };
}
