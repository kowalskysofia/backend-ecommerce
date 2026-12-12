
import "dotenv/config";
import mongoose from "mongoose";
import dns from "dns";
import app from "./app.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const MONGODB_URI = process.env.MONGODB_URI;
const PORT = process.env.PORT || 3000;
mongoose.connect(MONGODB_URI).then(() => {
    console.log("Conectado a MongoDB correctamente");

    app.listen(PORT, () => {
            console.log(`Server funcionando en puerto ${PORT}`);
    });

}).catch((error) => {
    console.log(error);
});
