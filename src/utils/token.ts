/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import * as CryptoJS from "crypto-js";
import { NextFunction, Request, Response } from "express";
import jwt, { TokenExpiredError } from "jsonwebtoken";
import { Token } from "../interface";
import  { UtilLog } from "./utilLog";
import { DecryptionError, ExpiredTokenError, InvalidTokenError, MissingClaimsError, UserNotFoundError } from "../errors/authErrors";
import { TokenService } from "../services/tokenService";
import { handleError } from "./errorHelper";

/**
 * Extrai o token do header Authorization
 */
function extrairToken(authorizationHeader?: string): string | null {
  if (!authorizationHeader) return null;
  if (authorizationHeader.startsWith("Bearer ")) {
    return authorizationHeader.split(" ")[1];
  }
  return authorizationHeader;
}

/**
 * Lazy initialization of TokenService to avoid circular dependency
 */
function getTokenService(): TokenService {
  return new TokenService();
}

/**
 * Interface para dados necessários no refresh do token
 */
interface DataToRefresh {
  id: string;
  email: string;
}

/**
 * Função utilitária para obter variáveis de ambiente obrigatórias
 * @param key Nome da variável
 * @param logKey Chave para log
 * @returns Valor da variável ou lança erro
 */
function getEnvVar(key: string, logKey: string): string {
  const value = process.env[key];
  if (!value) {
    UtilLog.erro(`Variável de ambiente '${key}' não definida.`);
    throw new Error(`Variável de ambiente '${key}' não definida.`);
  }
  return value;
}

/**
 * Criptografa o payload do token usando AES
 * @param obj Payload em string
 * @returns Token criptografado
 */
function encryptToken(obj: string): string {
  UtilLog.info("Criptografando payload token");
  try {
    const payload_key = getEnvVar("PAYLOAD_KEY", "encryptToken");
    const key = CryptoJS.enc.Utf8.parse(payload_key);
    const iv = CryptoJS.enc.Utf8.parse(payload_key);
    const encrypted = CryptoJS.AES.encrypt(
      CryptoJS.enc.Utf8.parse(obj.toString()),
      key,
      {
        keySize: 128 / 8,
        iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    );
    UtilLog.sucesso("Payload criptografado com sucesso!");
    return encrypted.toString();
  } catch (error: any) {
    UtilLog.erro(`Erro ao criptografar payload: ${error.message}`);
    throw new DecryptionError("Erro ao criptografar token");
  }
}

/**
 * Gera um token JWT criptografado
 * @param obj Dados do usuário
 * @returns Token JWT
 */
function gerarToken(obj: Token): string {
  try {
    const secretKey = getEnvVar("TOKEN_SECRET_BARBEARIA", "gerarToken");
    const corpoToken = JSON.stringify(obj);
    const newPayload = encryptToken(corpoToken);
    const tokenEncrypto = { tokenEnc: newPayload };
    const tokenExpireTime = Number(process.env.TOKEN_EXPIRES_IN_MINUTE) || 60;
    const jwtOptions: jwt.SignOptions = { expiresIn: `${tokenExpireTime}m` };
    const token = jwt.sign(tokenEncrypto, secretKey, jwtOptions);
    UtilLog.sucesso(`Token gerado com sucesso! Usuário: ${obj.email}`);
    return token;
  } catch (error: any) {
    UtilLog.erro(`Erro ao gerar token: ${error.message}`);
    throw new InvalidTokenError("Erro ao gerar token");
  }
}

/**
 * Descriptografa o payload do token
 * @param encrypted Token criptografado
 * @returns Payload em string
 */
function decryptToken(encrypted: string): string {
  UtilLog.info("Descriptografando payload token");
  try {
    const payload_key = getEnvVar("PAYLOAD_KEY", "decryptToken");
    const key = CryptoJS.enc.Utf8.parse(payload_key);
    const iv = CryptoJS.enc.Utf8.parse(payload_key);
    const decrypted = CryptoJS.AES.decrypt(encrypted.toString(), key, {
      keySize: 128 / 8,
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    UtilLog.sucesso("Payload descriptografado com sucesso!");
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error: any) {
    UtilLog.erro(`Erro ao descriptografar payload: ${error.message}`);
    throw new DecryptionError("Erro ao descriptografar token");
  }
}

/**
 * Valida se o token está dentro do tempo de vida
 */
function validLifeTimeToken(iat: number, exp: number): boolean {
  const tokenExpireTime = process.env.TOKEN_EXPIRES_IN_MINUTE ?? "60";
  const tokenExpireInMs = Number(tokenExpireTime) * 60000;
  const timeDiff = Math.abs(+new Date(exp) - +new Date(iat)) * 1000;
  return Math.trunc(timeDiff) <= tokenExpireInMs;
}

/**
 * Verifica se o token expirado pode ser atualizado (refresh)
 */
function isRefreshable(expiredAt: string): boolean {
  const timeDiff = Math.abs(+new Date() - +new Date(expiredAt)) / 60000;
  return Math.trunc(timeDiff) <= 10;
}

/**
 * Extrai dados para refresh do token, se possível
 */
function getDataToRefresh(token: string): DataToRefresh | null {
  try {
    const secretKey = getEnvVar("TOKEN_SECRET_BARBEARIA", "getDataToRefresh");
    const payloadTokenEnc = jwt.verify(token, secretKey) as jwt.JwtPayload;
    if (payloadTokenEnc) {
      // Se passar no verify, não pode fazer refresh
      const tokenEncript = jwt.decode(token) as jwt.JwtPayload;
      if (typeof tokenEncript?.tokenEnc === "undefined") return null;
      const tokenDecript = decryptToken(tokenEncript.tokenEnc);
      if (tokenDecript.length <= 0) return null;
      const { id }: DataToRefresh = JSON.parse(tokenDecript);
      UtilLog.erro(`Tentativa de refresh sem estar expirado - token: ${payloadTokenEnc}`);
      return null;
    }
  } catch (error: any) {
    if (error instanceof TokenExpiredError) {
      if (
        error?.name === "TokenExpiredError" &&
        isRefreshable(String(error.expiredAt))
      ) {
        const tokenEncript = jwt.decode(token) as jwt.JwtPayload;
        if (typeof tokenEncript?.tokenEnc === "undefined") return null;
        const tokenDecript = decryptToken(tokenEncript.tokenEnc);
        if (tokenDecript.length <= 0) return null;
        const { email, id }: DataToRefresh = JSON.parse(tokenDecript);
        if (typeof email === "undefined" || typeof id === "undefined") {
          UtilLog.erro("Token sem login ou id, refresh cancelado");
          return null;
        }
        return { email, id };
      }
    } else {
      UtilLog.erro(`Erro ao extrair dados para refresh: ${error.message}`);
    }
  }
  return null;
}

/**
 * Centraliza o tratamento de erros relacionados ao token
 */
function tratarErroToken(error: any, resp: Response) {
  let status = 500;
  let title = "Erro interno no servidor de autenticação.";
  let message = "Ocorreu um erro inesperado. Tente novamente mais tarde.";
  let logMsg = `Erro inesperado na validação do token: ${error.message}. Stack: ${error.stack}.`;

  if (error instanceof ExpiredTokenError) {
    status = 401;
    title = "Erro de autenticação.";
    message = `Sessão expirada em ${error.expiredAt?.toLocaleDateString("pt-BR")} ${error.expiredAt?.toLocaleTimeString("pt-BR")}. Realize a autenticação novamente.`;
    logMsg = `Token expirado: ${error.message}.`;
  } else if (
    error instanceof InvalidTokenError ||
    error instanceof DecryptionError ||
    error instanceof MissingClaimsError
  ) {
    status = 401;
    title = "Erro de autenticação.";
    message = "Token de autenticação inválido. Realize a autenticação novamente.";
    logMsg = `Token inválido: ${error.message}.`;
  } else if (error instanceof UserNotFoundError) {
    status = 401;
    title = "Erro de autenticação.";
    message = "Usuário associado ao token não encontrado ou inativo.";
    logMsg = `Usuário não encontrado: ${error.message}.`;
  }
  UtilLog.erro(logMsg);
  return resp.status(status).json(handleError(title, message));
}

/**
 * Middleware para validação do token JWT
 */
export const validaToken = async (
  req: Request,
  resp: Response,
  next: NextFunction
): Promise<any> => {
  UtilLog.info("Validando Token");
  const token = extrairToken(req.headers["authorization"]);
  if (!token) {
    UtilLog.erro("Request sem token");
    return resp.status(403).json(handleError(
      "Autenticação necessária.",
      "Token ausente ou malformado."
    ));
  }
  try {
    const tokenDados = await getTokenService().validateToken(token);
    req.customProperties = {
      email: tokenDados!.email,
      id: tokenDados!.id,
      token_data: tokenDados,
    };
    UtilLog.sucesso(`Token validado com sucesso para usuário ${tokenDados.email}.`);
    return next();
  } catch (error: any) {
    return tratarErroToken(error, resp);
  }
};

export {
  decryptToken,
  encryptToken,
  gerarToken,
  getDataToRefresh,
  validLifeTimeToken,
  isRefreshable,
};
