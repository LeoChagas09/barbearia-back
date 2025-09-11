import { UtilLog } from "../utils/utilLog";
import { UserRepository } from "../repositories/userRepository";
import { Token } from "../interface";
import Criptografar from "../utils/criptografar";
import { gerarToken } from "../utils/token";
import { handleError } from "../utils/errorHelper";

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async autenticar(email: string, senha: string): Promise<string> {
    UtilLog.info(`Iniciando autenticação para usuário: ${email}`);

    const user = await this.userRepository.findLogin(email);
    if (!user) {
      UtilLog.erro(`Usuário não encontrado ou inativo: ${email}`);
      return Promise.reject(handleError("Erro de autenticação.", "Usuário inativo ou não encontrado"));
    }

    const senhasConferem = await Criptografar.compararSenhas(senha, user.password);
    if (!senhasConferem) {
      UtilLog.erro(`Senha incorreta para usuário: ${email}`);
      return Promise.reject(handleError("Erro de autenticação.", "Email/Senha incorreta"));
    }

    const tokenData: Token = {
      id: user.id,
      email: user.email,
    };

    UtilLog.sucesso(`Usuário autenticado com sucesso: ${email}`);
    return gerarToken(tokenData);
  }
}
