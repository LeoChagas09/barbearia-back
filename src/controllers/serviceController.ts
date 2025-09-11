import { Request, Response, NextFunction } from "express";
import { ServiceService } from "../services/serviceService";
import { createServiceSchema, updateServiceSchema } from "../entities/serviceEntity";
import { ValidationError } from "../errors/AppError";

export class ServiceController {
  constructor(private serviceService: ServiceService) {
    this.serviceService = serviceService;
  }

  async insert(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.body.name || !req.body.price || !req.body.duration) {
        throw new ValidationError("Nome, preço e duração são obrigatórios.");
      }

      const serviceZod = createServiceSchema.parse(req.body);

      const service = await this.serviceService.createService(serviceZod);
      return res.status(201).json(service);
    } catch (error) {
      next(error);
    }
  }

  async show(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        throw new ValidationError("ID do serviço é obrigatório.");
      }

      const service = await this.serviceService.getServiceById(id);
      return res.status(200).json(service);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        throw new ValidationError("ID do serviço é obrigatório.");
      }

      // Valida apenas os campos que foram enviados
      const serviceZod = updateServiceSchema.parse(req.body);

      const service = await this.serviceService.updateService(id, serviceZod);
      return res.status(200).json(service);
    } catch (error) {
      next(error);
    }
  }

  async index(req: Request, res: Response, next: NextFunction) {
    try {
      const services = await this.serviceService.getAllServices();
      return res.status(200).json(services);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        throw new ValidationError("ID do serviço é obrigatório.");
      }

      const service = await this.serviceService.deleteService(id);
      return res.status(200).json(service);
    } catch (error) {
      next(error);
    }
  }
}
