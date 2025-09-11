import ShortUniqueId from "short-unique-id";
import { CreateServiceInput, UpdateServiceInput, IService } from "../entities/serviceEntity";
import { ServiceRepository } from "../repositories/serviceRepository";
import { UtilLog } from "../utils/utilLog";
import { ConflictError, InternalServerError, NotFoundError } from "../errors/AppError";

export class ServiceService {
  constructor(private serviceRepository: ServiceRepository) {}

  async createService(data: CreateServiceInput): Promise<IService> {
    try {
      const { randomUUID } = new ShortUniqueId({
        dictionary: "hex",
        length: 32,
      });

      const serviceId = randomUUID();
      data.id_service = serviceId;

      const service = await this.serviceRepository.insert(data);
      UtilLog.sucesso(`Serviço criado com sucesso: ${service.name}`);
      return service;
    } catch (error) {
      // Se for erro de constraint única (nome já existe, se aplicável)
      if (error instanceof Error && error.message.includes("unique")) {
        throw new ConflictError("Já existe um serviço com essas características");
      }

      // Para outros erros, relança como erro interno
      throw new InternalServerError("Erro interno ao criar serviço");
    }
  }

  async getServiceById(id_service: string): Promise<IService> {
    try {
      const service = await this.serviceRepository.findById(id_service);

      if (!service) {
        throw new NotFoundError("Serviço não encontrado");
      }

      UtilLog.sucesso(`Serviço encontrado: ${service.name}`);
      return service;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new InternalServerError("Erro interno ao buscar serviço");
    }
  }

  async updateService(id_service: string, data: UpdateServiceInput): Promise<IService> {
    try {
      // Verifica se o serviço existe
      const existingService = await this.serviceRepository.findById(id_service);
      if (!existingService) {
        throw new NotFoundError("Serviço não encontrado");
      }

      const updatedService = await this.serviceRepository.update(id_service, data);
      UtilLog.sucesso(`Serviço atualizado com sucesso: ${updatedService.name}`);
      return updatedService;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }

      // Se for erro de constraint única
      if (error instanceof Error && error.message.includes("unique")) {
        throw new ConflictError("Já existe um serviço com essas características");
      }

      throw new InternalServerError("Erro interno ao atualizar serviço");
    }
  }

  async getAllServices(): Promise<IService[]> {
    try {
      const services = await this.serviceRepository.findAll();
      UtilLog.sucesso(`${services.length} serviços encontrados`);
      return services;
    } catch {
      throw new InternalServerError("Erro interno ao buscar serviços");
    }
  }

  async deleteService(id_service: string): Promise<IService> {
    try {
      // Verifica se o serviço existe
      const existingService = await this.serviceRepository.findById(id_service);
      if (!existingService) {
        throw new NotFoundError("Serviço não encontrado");
      }

      const deletedService = await this.serviceRepository.delete(id_service);
      UtilLog.sucesso(`Serviço deletado com sucesso: ${deletedService.name}`);
      return deletedService;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }

      throw new InternalServerError("Erro interno ao deletar serviço");
    }
  }
}
