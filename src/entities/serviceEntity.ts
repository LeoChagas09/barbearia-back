import { z } from "zod";

export interface IService {
  id_service: string;
  name: string;
  description: string | null;
  price: number;
  duration: number;
  createdAt: Date;
}

// Schema completo para validação interna
export const serviceSchema = z.object({
  id_service: z.string().max(32),
  name: z.string().min(1, "Nome é obrigatório").max(100),
  description: z.string().max(500).optional().nullable(),
  price: z.number().positive("Preço deve ser positivo"),
  duration: z.number().int().positive("Duração deve ser um número inteiro positivo"),
  createdAt: z.date()
});

// Schema para criação de serviço (sem id_service e createdAt)
export const createServiceSchema = z.object({
  id_service: z.string().max(32),
  name: z.string().min(1, "Nome é obrigatório").max(100),
  description: z.string().max(500).optional().nullable(),
  price: z.number().positive("Preço deve ser positivo"),
  duration: z.number().int().positive("Duração deve ser um número inteiro positivo")
});

// Schema para atualização (campos opcionais)
export const updateServiceSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  price: z.number().positive("Preço deve ser positivo").optional(),
  duration: z.number().int().positive("Duração deve ser um número inteiro positivo").optional()
});

// Schema para resposta
export const serviceResponseSchema = serviceSchema;

// Tipos inferidos dos schemas
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type ServiceResponse = z.infer<typeof serviceResponseSchema>;

// Schema original para compatibilidade
export const iServiceZ = serviceSchema;
