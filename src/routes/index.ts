import { Router } from "express";
import { userRoutes } from "./userRoutes";

const router = Router();

// Agregação de todas as rotas
router.use("/users", userRoutes);

export { router };
