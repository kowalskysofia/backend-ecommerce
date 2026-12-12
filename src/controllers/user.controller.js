
import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const SALT_ROUNDS = 10;


async function createUser(req, res) {
    try {
        const {
            fullname,
            name,
            email,
            password,
            birth,
            country
        } = req.body;

        // validar los datos obligatorios
        if (!email || !password || !(fullname || name)) {
            return res.status(400).send({
                success: false,
                message: "Nombre, email y contraseña son obligatorios"
            });
        }

        // comprobar si el email ya esta registrado
        const usuarioExistente = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (usuarioExistente) {
            return res.status(409).send({
                success: false,
                message: "Ya existe un usuario con ese email"
            });
        }

        const newUser = new User({
        name: (fullname || name).trim(),
        email: email.trim().toLowerCase(),
        password: await bcrypt.hash(password, SALT_ROUNDS),
        bornDate: birth || undefined,
        country: country || undefined

        });

        await newUser.save();

        return res.status(201).send({
            success: true,
            message: "Usuario creado correctamente",
            user: {
                id: newUser._id.toString(),
                fullname: newUser.name,
                email: newUser.email,
                birth: newUser.bornDate,
                country: newUser.country,
                role: newUser.role
            }
        });
    } catch (error) {
        console.log(error);

        return res.status(500).send({
            success: false,
            message: "Error al crear el usuario"
        });
    }
}



async function getUsers(req, res) {
    try {
        const users = await User.find()
            .select("-password")
            .lean();

        const usuarios = users.map((user) => ({
            id: user._id.toString(),
            fullname: user.name,
            email: user.email,
            birth: user.bornDate,
            country: user.country || "",
            role: user.role
        }));

        return res.status(200).send(usuarios);
    } catch (error) {
        console.log(error);

        return res.status(500).send({
            success: false,
            message: "Error al obtener los usuarios"
        });
    }
}


async function updateUser(req, res) {
    try {
        const { id } = req.params;
        const {
            fullname,
            name,
            email,
            password,
            birth,
            country
        } = req.body;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).send({
                success: false,
                message: "Usuario no encontrado"
            });
        }

  
        if (email) {
            const emailNormalizado = email.trim().toLowerCase();
            const usuarioExistente = await User.findOne({
                email: emailNormalizado,
                _id: { $ne: id }
            });




            if (usuarioExistente) {
                return res.status(409).send({
                    success: false,
                    message: "Ese email ya está registrado"
                });
            }


            user.email = emailNormalizado;
        }

        // Actualizar los datos
        if (fullname || name) {

            user.name = (fullname || name).trim();
        }

        if (birth) { user.bornDate = birth;}

        if (country) {user.country = country;}
        if (password) {
            user.password = await bcrypt.hash(password, SALT_ROUNDS);
        }

        await user.save();

        return res.status(200).send({
            success: true,
            message: "Usuario actualizado correctamente",
            user: {
                id: user._id.toString(),
                fullname: user.name,
                email: user.email,
                birth: user.bornDate,
                country: user.country,
                role: user.role
            }
        });

    } catch (error) {
        console.log(error);

        return res.status(500).send({
            success: false,
            message: "Error al actualizar el usuario"
        });
    }
}



async function deleteUser(req, res) {
    try {
        const { id } = req.params;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).send({
                success: false,
                message: "Usuario no encontrado"
            });
        }


        if (String(user._id) === String(req.user._id)) {
            return res.status(400).send({
                success: false,
                message: "No podés eliminar tu propio usuario"
            });
        }

        await User.findByIdAndDelete(id);

        return res.status(200).send({
            success: true,
            message: "Usuario eliminado correctamente"
        });

    } catch (error) {
        console.log(error);

        return res.status(500).send({
            success: false,
            message: "Error al eliminar el usuario"
        });
    }
}


async function getUserById(req, res) {
    try {
        const { id } = req.params;
        const authUserId = req.user._id;

        if (
            id !== authUserId &&
            req.user.role !== "admin"
        ) {
            return res.status(403).send({
                success: false,
                message: "No tenés permiso para acceder a este usuario"
            });
        }

        const user = await User.findById(id);

        return res.status(200).send({
            success: true,
            message: "Usuario obtenido correctamente",
            user
        });

    } catch (error) {
        console.log(error);

        return res.status(500).send({
            success: false,
            message: "Error al obtener el usuario"
        });
    }
}


async function Login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).send({
                success: false,
                message: "Debés ingresar email y contraseña"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).send({
                success: false,
                message: "Credenciales incorrectas"
            });
        }

        const isValidPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!isValidPassword) {
            return res.status(400).send({
                success: false,
                message: "Credenciales incorrectas"
            });
        }

        user.password = undefined;
        const SECRET = process.env.JWT_SECRET;

        const token = jwt.sign(
            user.toObject(),
            SECRET,
            { expiresIn: "24h" }
        );

        return res.send({
            success: true,
            message: "Login exitoso",
            user,
            token
        });

    } catch (error) {
        console.log(error);
        return res.status(500).send({
            success: false,
            message: "Error al iniciar sesión"
        });
    }
}

export {
    createUser,
    getUsers,
    updateUser,
    Login,
    deleteUser,
    getUserById
};