
import * as argon2 from "argon2";
import { UtilLog } from "./utilLog";

// Classe para criptografar senha do operador utilizando a função hash
export default abstract class Criptografar {
  static async criptografarSenha(senha: string): Promise<string> {
    try {
      UtilLog.info("Criptografando senha do usuário");
      // Personalize os parâmetros de acordo com suas necessidades de segurança
      const hash = await argon2.hash(senha, {
        type: argon2.argon2id, // Algoritmo Argon2id
        memoryCost: 2 ** 16, // Ajuste o custo de memória
        timeCost: 2, // Ajuste o tempo de cálculo
        parallelism: 1, // Número de threads
      });

      UtilLog.sucesso("Senha criptografada com sucesso");
      return hash;
    } catch (error) {
      UtilLog.erro(`Erro ao criptografar senha: ${error}`);
      return Promise.reject("Erro ao criptografar senha");
    }
  }

  static async compararSenhas(
    senhaOperador: string,
    senhaHash: string
  ): Promise<boolean> {
    try {
      UtilLog.info("Comparando senhas fornecidas");
      const isMatch = await argon2.verify(senhaHash, senhaOperador);

      if (isMatch) {
        UtilLog.sucesso("Senhas conferem - autenticação válida");
      } else {
        UtilLog.aviso("Senhas não conferem - autenticação inválida");
      }

      return isMatch;
    } catch (error) {
      UtilLog.erro(`Erro ao comparar senhas: ${error}`);
      return false;
    }
  }

  static senhasConfirmacao(
    senha_nova: string,
    senha_nova_confirmacao: string
  ): boolean {
    UtilLog.info("Comparando senha nova com confirmação");
    if (senha_nova === senha_nova_confirmacao) {
      UtilLog.sucesso("Senhas de confirmação conferem");
      return true;
    }
    UtilLog.erro("Senhas de confirmação não conferem");
    return false;
  }

  static compararLogin(loginOperador: string, loginBD: string): boolean {
    UtilLog.info("Comparando credenciais de login");
    if (loginOperador === loginBD) {
      UtilLog.sucesso("Credenciais de login conferem");
      return true;
    } else {
      UtilLog.aviso("Credenciais de login não conferem");
      return false;
    }
  }
}
