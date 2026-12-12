
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import axios from "axios";

const MERCADOPAGO_URL = "https://api.mercadopago.com/v1/orders";

// POST /orders
export async function createOrder(req, res) {
    try {
        const { items, total } = req.body;

        const token = process.env.MP_ACCESS_TOKEN;

        if (!token) {
            throw new Error("No se encontró el token de Mercado Pago");
        }

        const {
            orderProducts,
            mpItems,
            totalCalculated
        } = await validateProducts(items, total);

        // Creamos la orden en nuestra base de datos
        const orderDB = await Order.create({
            products: orderProducts,
            total: totalCalculated,
            user: req.user._id,
            status: "pending"
        });

        const orderId = orderDB._id.toString();

        const body = {
            type: "online",
            total_amount: totalCalculated.toFixed(2),
            processing_mode: "manual",
            external_reference: orderId,
            items: mpItems,
            config: {
                online: {
                    success_url: `${process.env.FRONTEND_URL}/payment/success/${orderId}`,
                    failure_url: `${process.env.FRONTEND_URL}/payment/failure/${orderId}`,
                    pending_url: `${process.env.FRONTEND_URL}/payment/pending/${orderId}`,
                }
            }
        };

        console.log("PRODUCTOS ENVIADOS A MERCADO PAGO:", JSON.stringify(mpItems, null, 2));

        const mpResponse = await axios.post(MERCADOPAGO_URL, body, {
            headers: {
                Authorization: `Bearer ${token}`,
                "X-Idempotency-Key": orderId
            }
        });

        console.log("RESPUESTA MERCADO PAGO:", mpResponse.data);

        orderDB.checkout_url = mpResponse.data.checkout_url;
        orderDB.mpOrderId = mpResponse.data.id;

        await orderDB.save();

        return res.status(201).send({
            ok: true,
            order: orderDB
        });

    } catch (error) {
        console.error(
            "ERROR MERCADO PAGO:",
            JSON.stringify(error.response?.data || error.message, null, 2)
        );

        return res.status(500).send({
            ok: false,
            message: error.response?.data || error.message
        });
    }
}


// valida los productos antes de crear la orden
export async function validateProducts(items, totalReceived) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("No hay productos en la orden");
    }

    let totalCalculated = 0;
    const orderProducts = [];
    const mpItems = [];

    for (const item of items) {
        const quantity = Number(item.quantity);
        if (!item.product || !Number.isInteger(quantity) || quantity <= 0) {
            throw new Error("Producto o cantidad inválida");
        }
        const productDB = await Product.findById(item.product);
        if (!productDB) {
            throw new Error(`Producto no encontrado: ${item.product}`);
        }
        if (quantity > productDB.stock) {
            throw new Error(`Stock insuficiente para ${productDB.name}`);
        }

        const price = Number(productDB.price);

        if (!Number.isFinite(price) || price < 0) {
            throw new Error(`Precio inválido para ${productDB.name}`);
        }

        totalCalculated += price * quantity;

        orderProducts.push({
            product: productDB._id,
            price,
            quantity
        });

        // productos que envia a MP
        mpItems.push({
            title: productDB.name,
            unit_price: String(price.toFixed(2)),
            quantity
        });
    }

    totalCalculated = Number(totalCalculated.toFixed(2));

    if (
        !Number.isFinite(Number(totalReceived)) ||
        Math.round(Number(totalReceived) * 100) !==
        Math.round(totalCalculated * 100)
    ) {
        throw new Error("El total calculado no coincide con el total enviado");
    }

    return {
        orderProducts,
        mpItems,
        totalCalculated
    };
}


// GET /orders/payments/:id
export async function getOrderPayments(req, res) {
    try {
        const { id } = req.params;

        const orderDB = await Order.findById(id);

        if (!orderDB) {
            return res.status(404).send({
                ok: false,
                message: "Orden no encontrada"
            });
        }

        if (!orderDB.mpOrderId) {
            return res.status(400).send({
                ok: false,
                message: "La orden no tiene un identificador de Mercado Pago"
            });
        }

        const token = process.env.MP_ACCESS_TOKEN;

        const { data } = await axios.get(
            `${MERCADOPAGO_URL}/${orderDB.mpOrderId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (data.status_detail === "accredited") {
            orderDB.status = "paid";
            await orderDB.save();
        }

        return res.status(200).send({
            ok: true,
            order: orderDB
        });

    } catch (error) {
        console.error(
            "ERROR AL CONSULTAR EL PAGO:",
            JSON.stringify(error.response?.data || error.message, null, 2)
        );

        return res.status(500).send({
            ok: false,
            message: error.response?.data || error.message
        });
    }
}

// GET /orders
export async function getOrders(req, res) {
    try {

        const filter = req.user.role === "admin"
            ? {}
            : { user: req.user._id };

        const orders = await Order.find(filter)
            .populate("user", "name email")
            .populate("products.product", "name image")
            .sort({ createdAt: -1 });

        return res.status(200).send({
            ok: true,
            orders
        });

    } catch (error) {
        console.error("ERROR AL OBTENER LAS ÓRDENES:", error);

        return res.status(500).send({
            ok: false,
            message: error.message
        });
    }
}

// GET /orders/:id
export async function getOrderById(req, res) {
    try {
        const { id } = req.params;

        const order = await Order.findById(id)
            .populate("user", "name email")
            .populate("products.product", "name image");
        if (!order) {
            return res.status(404).send({
                ok: false,
                message: "Orden no encontrada"
            });
        }
        if (req.user._id.toString() !== order.user._id.toString()) {
            return res.status(403).send({
                ok: false,
                message: "No tienes permiso para ver esta orden"
            });
        }
        return res.status(200).send({
            ok: true,
            order
        });
    } catch (error) {
        console.error("ERROR AL OBTENER LA ORDEN:", error);
        return res.status(500).send({
            ok: false,
            message: error.message
        });
    }
}
