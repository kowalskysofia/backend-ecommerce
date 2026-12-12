
import { Router } from "express";
import {
    createPreference,
    receiveWebhook
} from "../controllers/payments.controller.js";

import { authenticate } from "../middleware/auth.js";

const router = Router();
// preferencia de pago (requiere estar autenticado)
router.post("/payments/create-preference", authenticate, createPreference);

// notificaciones de MP (sin autenticacion)
router.post("/payments/webhook", receiveWebhook);
export default router;
