import ShortUniqueId from "short-unique-id";
import { CreateUserInput, IUser } from "../entities/userEntity";
import { UserRepository } from "../repositories/userRepository";
import { UtilLog } from "../utils/utilLog";
import { ConflictError, InternalServerError } from "../errors/AppError";
import Criptografar from "../utils/criptografar";

export class UserService {
  constructor(private userRepository: UserRepository) {}

  async createUser(data: CreateUserInput): Promise<IUser> {
    try {
      const { randomUUID } = new ShortUniqueId({
        dictionary: "hex",
        length: 32,
      });

      const userId = randomUUID();

      data.password = await Criptografar.criptografarSenha(data.password);
      data.id = userId;

      const user = await this.userRepository.insert(data);
      UtilLog.sucesso(`Usuário criado com sucesso: ${user.email}`);
      return user;
    } catch (error) {
      // Se for erro de constraint única (email já existe)
      if (error instanceof Error && error.message.includes("unique")) {
        throw new ConflictError("Este email já está sendo usado por outro usuário");
      }

      // Para outros erros, relança como erro interno
      throw new InternalServerError("Erro interno ao criar usuário");
    }
  }
}
