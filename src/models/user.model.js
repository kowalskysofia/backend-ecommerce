
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const userSchema = new Schema({

    name: {
        type: String,
        required: true,
        minLength: 2,
        maxLength: 100,
        trim: true,
    },

    email: {
        type: String,
        unique: true,
        index: true,
        required: true,
        minLength: 2,
        maxLength: 150,
        trim: true,
        lowercase: true,
        match: [
            /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/,
            "Por favor ingresa un email válido"
        ]
    },

    password: {
        type: String,
        required: true,
        minLength: 4,
        maxLength: 128,
        trim: true,
    },

    role: {
        type: String,
        default: "client",
        enum: ["client", "admin"],
    },

    bornDate: {
        type: Date,
        validate: {
            validator: function (fechaNacimientoEnviada) {
                const diezAñosAtras =
                    new Date().getTime() - 10 * 365 * 24 * 60 * 60 * 1000;

                return fechaNacimientoEnviada <= new Date(diezAñosAtras);
            },
            message: "La fecha de nacimiento debe indicar una edad mínima de 10 años"
        }
    },

    country: {
        type: String,
        trim: true,
    },

    image: {
        type: String,
    },

    active: {
        type: Boolean,
        default: true,
    }

}, { timestamps: true });

const User = model("User", userSchema);

export default User;
