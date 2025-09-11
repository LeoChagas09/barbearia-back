import { z } from "zod";

export interface IUser {
  id: string;
  email: string;
  password: string;
  createdAt: Date;
}

// Schema completo para validação interna
export const userSchema = z.object({
  id: z.string().max(32),
  email: z.email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres").max(100),
  createdAt: z.date()
});

// Schema para criação de usuário (sem id e createdAt)
export const createUserSchema = z.object({
  id: z.string().max(32),
  email: z.email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres").max(100)
});

// Schema para login
export const loginUserSchema = z.object({
  email: z.email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória")
});

// Schema para atualização (campos opcionais)
export const updateUserSchema = z.object({
  email: z.email("Email inválido").optional(),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres").max(100).optional()
});

// Schema para resposta (sem senha)
export const userResponseSchema = userSchema.omit({ password: true });

// Tipos inferidos dos schemas
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;

// Mantendo o schema original para compatibilidade
export const iUserZ = userSchema;
