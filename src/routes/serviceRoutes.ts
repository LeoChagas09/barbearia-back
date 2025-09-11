import { Router } from "express";
import { ServiceController } from "../controllers/serviceController";
import { ServiceService } from "../services/serviceService";
import { ServiceRepository } from "../repositories/serviceRepository";
import { GlobalErrorHandler } from "../middleware/errorHandler";

const router = Router();

// Instâncias
const serviceRepository = new ServiceRepository();
const serviceService = new ServiceService(serviceRepository);
const serviceController = new ServiceController(serviceService);

// Rotas com tratamento de erro usando asyncHandler
router.post(
  "/",
  GlobalErrorHandler.asyncHandler(serviceController.insert.bind(serviceController))
);

router.get(
  "/",
  GlobalErrorHandler.asyncHandler(serviceController.index.bind(serviceController))
);

router.get(
  "/:id",
  GlobalErrorHandler.asyncHandler(serviceController.show.bind(serviceController))
);

router.put(
  "/:id",
  GlobalErrorHandler.asyncHandler(serviceController.update.bind(serviceController))
);

router.delete(
  "/:id",
  GlobalErrorHandler.asyncHandler(serviceController.delete.bind(serviceController))
);

export { router as serviceRoutes };
