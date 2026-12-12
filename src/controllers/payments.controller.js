
import { MercadoPagoConfig, Preference, Payment } from "mercadopago";
import Order from "../models/order.model.js";
import { validateProducts } from "./order.controller.js";

// Configuracion de MP
const client = new MercadoPagoConfig({
    accessToken: process.env.MP_ACCESS_TOKEN
});
const preference = new Preference(client);
const payment = new Payment(client);



// POST /payments/create-preference
export async function createPreference(req, res) {
    let orderDB;

    try {
        const { items, total } = req.body;

        if (!process.env.MP_ACCESS_TOKEN) {
            throw new Error("No se encontró el token de Mercado Pago");
        }

        if (!process.env.FRONTEND_URL || !process.env.BACKEND_URL) {
            throw new Error("Faltan las URLs del frontend o backend");
        }

        const {
            orderProducts,
            mpItems,
            totalCalculated
        } = await validateProducts(items, total);

        // orden en nuestra base de datos
        orderDB = await Order.create({
            products: orderProducts,
            total: totalCalculated,
            user: req.user._id,
            status: "pending"
        });

        const orderId = orderDB._id.toString();

        //preferencia de pago
        const response = await preference.create({
            body: {
                items: mpItems.map(item => ({
                    title: item.title,
                    quantity: item.quantity,
                    unit_price: Number(item.unit_price),
                    currency_id: "ARS"
                })),

                external_reference: orderId,

                back_urls: {
                    success: `${process.env.FRONTEND_URL}/payment/success/${orderId}`,
                    failure: `${process.env.FRONTEND_URL}/payment/failure/${orderId}`,
                    pending: `${process.env.FRONTEND_URL}/payment/pending/${orderId}`
                },

                notification_url: `${process.env.BACKEND_URL}/api/payments/webhook`,

                auto_return: "approved"
            }
        });

        orderDB.checkout_url = response.init_point;
        await orderDB.save();

        return res.status(201).send({
            ok: true,
            order: orderDB,
            init_point: response.init_point
        });

    } catch (error) {
        console.error(
            "Error al crear preferencia:",
            error.response?.data || error.message
        );
        if (orderDB) {
            await Order.findByIdAndDelete(orderDB._id);
        }

        return res.status(500).send({
            ok: false,
            message: error.response?.data || error.message
        });
    }
}

// POST /payments/webhook
export async function receiveWebhook(req, res) {
    try {
        const type = req.query.type || req.body.type;

        const paymentId =
            req.query["data.id"] ||
            req.body.data?.id;

        if (type !== "payment" || !paymentId) {
            return res.sendStatus(200);
        }
        const paymentResponse = await payment.get({
            id: paymentId
        });
        const orderId = paymentResponse.external_reference;

        if (!orderId) {
            return res.sendStatus(200);
        }

        const orderDB = await Order.findById(orderId);

        if (!orderDB) {
            return res.sendStatus(200);
        }

        // actualiza solamente si el importe y la moned coinciden
        const paymentAmount = Number(paymentResponse.transaction_amount);
        const orderAmount = Number(orderDB.total);

        const amountMatches =
            Math.round(paymentAmount * 100) ===
            Math.round(orderAmount * 100);
        if (
            paymentResponse.currency_id !== "ARS" ||
        !amountMatches
        ) {
            console.error("El importe o la moneda del pago no coinciden con la orden.");
            return res.sendStatus(200);
        }

        if (paymentResponse.status === "approved") {
            orderDB.status = "paid";
            orderDB.paymentMethod = paymentResponse.payment_method_id;
        } else if (
            paymentResponse.status === "rejected" ||
            paymentResponse.status === "cancelled"
        ) {
            orderDB.status = "cancelled";
        }

     await orderDB.save();

        return res.sendStatus(200);

    } catch (error) {
        console.error(
            "ERROR EN WEBHOOK:",
            error.response?.data || error.message
        );
        return res.sendStatus(500);
    }
}
