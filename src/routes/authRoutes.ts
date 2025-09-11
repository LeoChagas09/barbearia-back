import { Router } from "express";
import { AuthController } from "../controllers/authController";
import { GlobalErrorHandler } from "../middleware/errorHandler";

const router = Router();

// Instâncias
const authController = new AuthController();

// Rotas com tratamento de erro usando asyncHandler
router.post(
  "/login",
  GlobalErrorHandler.asyncHandler(authController.autenticar.bind(authController))
);

export { router as authRoutes };
