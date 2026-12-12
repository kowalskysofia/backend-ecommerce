import Product from "../models/product.model.js"
import { v2 as cloudinary } from "cloudinary"



// funcion para obetener todos los productos
export async function getProducts(req, res) {
    try {
        //Obtener todos los productos desde la base de datos
        const productos = await Product.find();

        return res.status(200).send({
            success: true,
            message: "Productos obtenidos correctamente",
            products: productos,
        })
    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al obtener los productos",
        })
    }
}



// funcion para obetener un producto por su ID
export async function getProductById(req, res) {
    try {

        //primero debemos obtener el id del producto que la persona que hace la solicitud esta buscando
        const id = req.params.id;
        //Buscamos el producto 
        const product = await Product.findById(id); 

        if (!product) {
            return res.status(404).send({
                success: false,
                message: "Producto no encontrado"
            })
        }
        return res.status(200).send({
            success: true,
            product,
            message: "Producto obtenido correctamente"
        })



    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al obtener el producto",
        })
    }
}

// funcion para crear un nuevo producto 
export async function createProduct(req, res) {
    try {

        const imageUrl = req.file ? await uploadProductImage(req, res) : undefined

        // req.body.createdAt = '2020-01-01T00:00:00.000Z'
        req.body.createdAt = undefined



        const nuevoProducto = Product({
            ...req.body,
            image: imageUrl
        });

        console.log(nuevoProducto);

        //Guardar el producto en la base de datos
        await nuevoProducto.save()

        //Siempre hay que devolver una respuesta al cliente
        return res.status(201).send({
            success: true,
            product: nuevoProducto,
            messsage: "Producto creado correctamente"
        })

    } catch (error) {
        console.log(error) 

        if (error.name === "ValidationError") {
            return res.status(400).send({
                success: false,
                message: "Error de validación",
            })
        }

        return res.status(500).send({
            success: false,
            message: "Error al crear el producto"
        }) //Al usuario le dejaos un mensaje generico, sin exponer detalles internos

    }
}

async function uploadProductImage(req, res) {
    const file = req.file;

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_KEY,
        api_secret: process.env.CLOUDINARY_SECRET
    });

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {},
            (error, result) => {
                if (error) {
                    console.log("Error al subir la imagen a Cloudinary", error);
                    return reject(error);
                }

                console.log("Resultado de Cloudinary", result);

                return resolve(result.secure_url);
            }
        );
        stream.on("error", reject);
        stream.end(file.buffer);
    });
}




// actualizar un producto por su ID

export async function updateProduct(req, res) {
    try {
        const id = req.params.id;


        const datosActualizar = {
            ...req.body
        };

        // Si se selecciono una imagen nueva, la subimos a Cloudinary
        // Si no se seleccionó ninguna, no modificamos el campo image 
        if (req.file) {
            const imageUrl = await uploadProductImage(req, res);
            datosActualizar.image = imageUrl;
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            datosActualizar,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).send({
                success: false,
                message: "Producto no encontrado"
            });
        }

        return res.status(200).send({
            success: true,
            product: updatedProduct,
            message: "Producto actualizado correctamente"
        });

    } catch (error) {
        console.log(error);

        if (error.name === "ValidationError") {
            return res.status(400).send({
                success: false,
                message: "Error de validación"
            });
        }

        return res.status(500).send({
            success: false,
            message: "Error al actualizar el producto"
        });
    }
}



//eliminar un producto por su ID
export async function deleteProduct(req, res) {
    try {

        const id = req.params.id;

        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).send({
                success: false,
                message: "Producto no encontrado"
            })
        }
        return res.status(200).send({
            success: true,
            message: "Producto eliminado correctamente.",
        })
    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al eliminar el producto",
        })
    }
}


