
// Middleware de autenticación para verificar el token JWT

import jwt from "jsonwebtoken";

//verificar que el usuario esté autenticado
function authenticate(req, res, next) {
    const SECRET = process.env.JWT_SECRET;
    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).send({
            success: false,
            message: "Token no proporcionado"
        });
    }

    const [scheme, token] = authorization.split(" ");
    if (scheme !== "Bearer" || !token) {
        return res.status(401).send({
            success: false,
            message: "Formato de token inválido"
        });
    }

    try {
        // verificar el token
        const payload = jwt.verify(token, SECRET);

        //  guardar los datos del usuario para los siguientes middlewares
        req.user = payload;

        next();

    } catch (error) {
        console.log(error);

        return res.status(401).send({
            success: false,
            message: "Token inválido o expirado"
        });
    }
}
//verificar que el usuario sea administrador
function isAdmin(req, res, next) {
    const role = req.user?.role;
    if (role !== "admin") {
        return res.status(403).send({
            success: false,
            message: "Acceso denegado: se requieren privilegios de administrador"
        });
    }



    next();
}

export { authenticate, isAdmin };
