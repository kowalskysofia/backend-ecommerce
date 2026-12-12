
import { Router } from "express";
import {
    createOrder,
    getOrderPayments,
    getOrderById,
    getOrders
} from "../controllers/order.controller.js";

import { authenticate } from "../middleware/auth.js";

const router = Router();
// Crear una orden
router.post("/orders", authenticate, createOrder);
// Obtener todas las órdenes
router.get("/orders", authenticate, getOrders);
// Consultar el estado del pago
router.get("/orders/payments/:id", authenticate, getOrderPayments);

// Obtener una orden por ID
router.get("/orders/:id", authenticate, getOrderById);

export default router;
