
import { Router } from "express";

import {
    createUser,
    Login,
    getUserById,
    getUsers,
    updateUser,
    deleteUser
} from "../controllers/user.controller.js";

import {
    authenticate,
    isAdmin
} from "../middleware/auth.js";

const router = Router();

// Crear usuario
router.post("/users", createUser);
// Iniciar sesión
router.post("/users/login", Login);
// Obtener todos los usuarios (solo administrador)
router.get("/users", authenticate, isAdmin, getUsers);
// Obtener un usuario por ID
router.get("/users/:id", authenticate, getUserById);
// Actualizar usuario (solo administrador)
router.put("/users/:id", authenticate, isAdmin, updateUser);
// Eliminar usuario (solo administrador)
router.delete("/users/:id", authenticate, isAdmin, deleteUser);

export default router;
