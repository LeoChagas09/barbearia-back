/* eslint-disable @typescript-eslint/no-unused-vars */
import { Request, Response, NextFunction } from "express";
import { UserService } from "../services/userService";
import { createUserSchema, iUserZ } from "../entities/userEntity";
import { ValidationError } from "../errors/AppError";

export class UserController {
  constructor(private userService: UserService) {
    this.userService = userService;
  }

  async insert(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.body.email || !req.body.password) {
        throw new ValidationError("Email e senha são obrigatórios.");
      }

      const userZod = createUserSchema.parse(req.body);

      const user = await this.userService.createUser(userZod);
      return res.status(201).json({
        status: "success",
        message: "Usuário criado com sucesso",
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
}
