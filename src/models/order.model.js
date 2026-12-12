
import mongoose from "mongoose";

const { Schema } = mongoose;
const orderSchema = new Schema({
    total: {
        type: Number,
        required: true
    },
    products: [
        {
            product: {
                type: Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },
            price: {
                type: Number,
                required: true
            },
            quantity: {
                type: Number,
                required: true
            }
        }
    ],
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "inprogress", "completed", "delivered", "shipped","cancelled" , "paid"],
        default: "pending"
    },
    paymentMethod: {
        type: Schema.Types.Mixed,
        default: null
    },
    checkout_url: String,
    mpOrderId:String,
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);


