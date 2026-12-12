# Glowy - Backend

Backend de **Glowy**, un e-commerce de productos de skincare y cuidado de la piel, desarrollado como proyecto integrador del curso Full Stack.
La API permite gestionar usuarios, productos, órdenes y pagos, utilizando una base de datos MongoDB y autenticación mediante JSON Web Tokens (JWT).

## Tecnologías utilizadas

- **Node.js:** entorno de ejecución de JavaScript.
- **Express:** framework para desarrollar la API REST.
- **MongoDB:** base de datos NoSQL.
- **Mongoose:** modelado y gestión de datos.
- **JWT (jsonwebtoken):** autenticación de usuarios.
- **Bcrypt:** encriptación de contraseñas.
- **Multer:** gestión de archivos e imágenes.
- **Cloudinary:** almacenamiento de imágenes.
- **Mercado Pago:** integración de pagos mediante Checkout Pro.
- **Axios:** solicitudes HTTP.
- **Dotenv:** gestión de variables de entorno.
- **Cors:** configuración de acceso entre frontend y backend.

## Funcionalidades
- Registro e inicio de sesión de usuarios.
- Autenticación mediante JWT.
- Gestión de roles: cliente y administrador.
- CRUD de productos.
- CRUD de usuarios.
- Gestión de órdenes de compra.
- Validación de stock disponible.
- Carga y almacenamiento de imágenes mediante Cloudinary.
- Creación de preferencias de pago con Mercado Pago Checkout Pro.
- Recepción de notificaciones de pago mediante Webhooks.


## Instalación y ejecución

1. Clonar el repositorio:
```bash
git clone URL_DEL_REPOSITORIO
```

2. Ingresar a la carpeta del proyecto:
```bash
cd ecommerce-backend
```

3. Instalar las dependencias:
```bash
npm install
```

4. Crear un archivo `.env` en la raíz del proyecto y configurar las variables de entorno.

5. Iniciar el servidor en modo desarrollo:
```bash
npm run dev
```

Para iniciar el servidor en modo normal:
```bash
npm start
```

El servidor utiliza el puerto 3000 por defecto, salvo que se configure otro mediante la variable `PORT`.

## Variables de entorno
El proyecto necesita las siguientes variables de entorno:

```env
MONGODB_URI=
PORT=3000
JWT_SECRET=

CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_CLOUD_NAME=

MP_ACCESS_TOKEN=

FRONTEND_URL=
BACKEND_URL=
```

## Endpoints de la API
Todas las rutas utilizan el prefijo `/api`.

### Productos

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/products` | Obtener todos los productos | Público |
| GET | `/api/products/:id` | Obtener un producto por ID | Público |
| POST | `/api/products` | Crear un producto | Administrador |
| PUT | `/api/products/:id` | Actualizar un producto | Administrador |
| DELETE | `/api/products/:id` | Eliminar un producto | Administrador |

### Usuarios

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/users` | Registrar un usuario | Público |
| POST | `/api/users/login` | Iniciar sesión | Público |
| GET | `/api/users` | Obtener todos los usuarios | Administrador |
| GET | `/api/users/:id` | Obtener un usuario por ID | Autenticado |
| PUT | `/api/users/:id` | Actualizar un usuario | Administrador |
| DELETE | `/api/users/:id` | Eliminar un usuario | Administrador |

### Órdenes

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/orders` | Crear una orden | Autenticado |
| GET | `/api/orders` | Obtener todas las órdenes | Autenticado |
| GET | `/api/orders/payments/:id` | Consultar el estado del pago | Autenticado |
| GET | `/api/orders/:id` | Obtener una orden por ID | Autenticado |

### Pagos - Mercado Pago

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/payments/create-preference` | Crear una preferencia de pago | Autenticado |
| POST | `/api/payments/webhook` | Recibir notificaciones de Mercado Pago | Público |

Las rutas protegidas requieren autenticación mediante un token JWT enviado en el encabezado `Authorization` con el formato `Bearer TOKEN`.

## Gestión de usuarios y roles

La aplicación cuenta con dos roles:

- **Cliente:** puede registrarse desde la aplicación, iniciar sesión y acceder a las funcionalidades destinadas a clientes.
- **Administrador:** inicia sesión desde el mismo formulario que los clientes. El sistema reconoce su rol y habilita el panel de administración.

Desde el panel de administración es posible gestionar productos y usuarios. El administrador puede crear nuevos usuarios, pero estos se registran con el rol de cliente. No es posible crear cuentas de administrador desde la interfaz de la aplicación.

## Usuarios de prueba

Se encuentran disponibles las siguientes cuentas para probar los distintos roles de la aplicación:

| Rol | Correo electrónico | Contraseña |
|---|---|---|
| Cliente | cliente@cliente.com | 1234 |
| Administrador | admin@admin.com | 1234 |

Estas cuentas están destinadas a la evaluación del proyecto.

## Integración con Mercado Pago
El backend integra **Mercado Pago Checkout Pro** para procesar los pagos de las órdenes.

El flujo contempla:
1. Creación de una orden en la base de datos.
2. Validación de productos, cantidades, precios y stock.
3. Creación de una preferencia de pago.
4. Redirección del usuario a Mercado Pago.
5. Recepción de notificaciones mediante Webhooks.
6. Actualización del estado de la orden según el resultado del pago.
La integración requiere configurar el token de acceso de Mercado Pago y las URLs públicas del frontend y backend.

## Autor
Desarrollado por Sofía Cabrera Kowalsky.
Proyecto integrador del curso Full Stack.