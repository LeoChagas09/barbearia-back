import { Router } from "express";
import { userRoutes } from "./userRoutes";
import { authRoutes } from "./authRoutes";
import { serviceRoutes } from "./serviceRoutes";

const router = Router();

// Agregação de todas as rotas
router.use("/users", userRoutes);
router.use("/auth", authRoutes);
router.use("/services", serviceRoutes);

export { router };
