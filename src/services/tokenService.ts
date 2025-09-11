
/* eslint-disable @typescript-eslint/no-explicit-any */
// src/services/TokenService.ts
import jwt, { TokenExpiredError } from "jsonwebtoken";
import { Token } from "../interface"; // Certifique-se de que o caminho está correto
import {
  decryptToken,
  isRefreshable,
  validLifeTimeToken,
} from "../utils/token"; // Certifique-se de que o caminho está correto
import { UtilLog } from "../utils/utilLog";
import { handleError } from "../utils/errorHelper";
import {
  InvalidTokenError,
  ExpiredTokenError,
  UserNotFoundError,
  DecryptionError,
  MissingClaimsError
} from "../errors/authErrors"; // Importe suas novas classes de erro
import { UserRepository } from "../repositories/userRepository";

export class TokenService {
  private secretKey: string;
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.secretKey = process.env.TOKEN_SECRET_BARBEARIA || "";
    if (!this.secretKey) {
      UtilLog.erro("Variável de ambiente TOKEN_SECRET_BARBEARIA não definida. O serviço de token pode não funcionar corretamente.");
    }
  }

  /**
   * Valida um token JWT, verificando sua integridade, expiração e os dados do usuário associado.
   * @param token O token JWT a ser validado.
   * @param userIp O endereço IP do usuário, para fins de log.
   * @returns Uma Promise que resolve com os dados do token (Token) se for válido, ou rejeita com um erro específico.
   */
  public async validateToken(token: string): Promise<Token> {
    try {
      UtilLog.info("Iniciando validação do token.");
      // 1. Verificação e Decodificação do JWT
      const payloadTokenEnc = jwt.verify(token, this.secretKey) as jwt.JwtPayload;
      // 2. Validação das Claims Essenciais (iat, exp)
      const { iat, exp } = payloadTokenEnc;
      if (!iat || !exp || !validLifeTimeToken(iat, exp)) {
        UtilLog.erro("Claims inválidas no payload do token.");
        throw new MissingClaimsError("Claims (iat, exp) do token são inválidas ou ausentes.");
      }
      // 3. Descriptografia do Token Interno
      const decoded = decryptToken(payloadTokenEnc.tokenEnc);
      if (!decoded) {
        UtilLog.erro("Não foi possível descriptografar o token interno.");
        throw new DecryptionError("Não foi possível descriptografar o token interno.");
      }
      // 4. Parsing e Validação dos Dados do Token
      const tokenDados = JSON.parse(decoded) as Token;
      if (!tokenDados.id) {
        UtilLog.erro("Token interno não contém o parâmetro id.");
        throw new MissingClaimsError("Token interno não contém o ID do usuário.");
      }
      // 5. Verificação do Usuário no Banco de Dados
      const usuario = await this.userRepository.findLogin(tokenDados.email);
      if (!usuario) {
        UtilLog.erro(`Usuário associado ao token (${tokenDados.email}) não encontrado no banco de dados.`);
        throw new UserNotFoundError("Usuário associado ao token não encontrado.");
      }
      UtilLog.sucesso(`Token validado com sucesso para usuário ${tokenDados.email}.`);
      return tokenDados;
    } catch (error: any) {
      let logMsg = `Erro inesperado na validação do token: ${error.message}. Stack: ${error.stack}.`;
      if (error instanceof TokenExpiredError) {
        const expiredAtDate = error.expiredAt ? new Date(error.expiredAt) : undefined;
        if (expiredAtDate && isRefreshable(expiredAtDate.toISOString())) {
          UtilLog.aviso("Token expirado mas pode ser atualizado (refreshable).");
          throw new ExpiredTokenError("Token JWT expirado, mas é renovável.", expiredAtDate);
        }
        logMsg = "Token JWT expirado e não é renovável.";
        UtilLog.erro(logMsg);
        // Lança erro formatado
        throw new ExpiredTokenError(
          `Sessão expirada em ${expiredAtDate?.toLocaleDateString("pt-BR")} ${expiredAtDate?.toLocaleTimeString("pt-BR")}. Realize a autenticação novamente.`,
          expiredAtDate
        );
      } else if (
        error instanceof InvalidTokenError ||
        error instanceof DecryptionError ||
        error instanceof MissingClaimsError
      ) {
        logMsg = `Token inválido: ${error.message}.`;
        UtilLog.erro(logMsg);
        throw new InvalidTokenError(
          "Token de autenticação inválido. Realize a autenticação novamente."
        );
      } else if (error instanceof UserNotFoundError) {
        logMsg = `Usuário não encontrado: ${error.message}.`;
        UtilLog.erro(logMsg);
        throw new UserNotFoundError(
          "Usuário associado ao token não encontrado ou inativo."
        );
      } else {
        UtilLog.erro(logMsg);
        throw handleError(
          "Ocorreu um erro inesperado. Tente novamente mais tarde.",
          new Error("Erro interno do servidor")
        );
      }
    }
  }
}
