import { Router } from "express";
import { UserController } from "../controllers/userController";
import { UserService } from "../services/userService";
import { UserRepository } from "../repositories/userRepository";
import { GlobalErrorHandler } from "../middleware/errorHandler";

const router = Router();

// Instâncias
const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

// Rotas com tratamento de erro usando asyncHandler
router.post(
  "/",
  GlobalErrorHandler.asyncHandler(userController.insert.bind(userController))
);

export { router as userRoutes };
