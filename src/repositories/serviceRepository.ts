import { CreateServiceInput, UpdateServiceInput, IService } from "../entities/serviceEntity";
import { prisma } from "../lib/prisma";

export class ServiceRepository {
  // Método para inserir um novo serviço
  async insert(data: CreateServiceInput): Promise<IService> {
    const newService = await prisma.service.create({ data });
    return newService;
  }

  // Método para buscar serviço por ID
  async findById(id_service: string): Promise<IService | null> {
    return prisma.service.findUnique({
      where: { id_service },
    });
  }

  // Método para atualizar um serviço
  async update(id_service: string, data: UpdateServiceInput): Promise<IService> {
    const updatedService = await prisma.service.update({
      where: { id_service },
      data
    });
    return updatedService;
  }

  // Método para listar todos os serviços
  async findAll(): Promise<IService[]> {
    return prisma.service.findMany({
      orderBy: { createdAt: "desc" }
    });
  }

  // Método para deletar um serviço
  async delete(id_service: string): Promise<IService> {
    return prisma.service.delete({
      where: { id_service }
    });
  }
}
