import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/authService";
import { UtilLog } from "../utils/utilLog";
import { ValidationError } from "../errors/AppError";

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async autenticar(req: Request, resp: Response, next: NextFunction): Promise<Response | void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new ValidationError("Email e senha são obrigatórios");
      }

      UtilLog.info(`Tentativa de autenticação para: ${email}`);

      const token = await this.authService.autenticar(email, password);

      UtilLog.sucesso(`Login realizado com sucesso para: ${email}`);

      return resp.status(200).json({
        status: "success",
        message: "Login realizado com sucesso",
        token
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
      UtilLog.erro(`Erro ao autenticar usuário: ${errorMessage}`);
      next(error);
    }
  }
}
