import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/db.js";
import authRoutes from "./modules/auth/auth.routes.js";
import productRoutes from "./modules/products/product.routes.js";
import orderRoutes from "./modules/orders/order.routes.js";
import auctionRoutes from "./modules/auctions/auction.routes.js";
import reviewRoutes from "./modules/reviews/review.routes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import Auction from "./modules/auctions/auction.model.js";

import "./modules/auth/auth.model.js";
import "./modules/products/product.model.js";
import "./modules/categories/category.model.js";
import "./modules/orders/order.model.js";
import "./modules/auctions/bid.model.js";
import "./modules/reviews/review.model.js";

dotenv.config();
connectDB();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: "http://localhost:5173", credentials: true },
});

io.on("connection", (socket) => {
  console.log(`Client connecte : ${socket.id}`);

  socket.on("rejoindre_enchere", (enchereId) => {
    socket.join(`enchere_${enchereId}`);
  });

  socket.on("quitter_enchere", (enchereId) => {
    socket.leave(`enchere_${enchereId}`);
  });

  socket.on("disconnect", () => {
    console.log(`Client deconnecte : ${socket.id}`);
  });
});

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auctions", auctionRoutes);
app.use("/api/reviews", reviewRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API TIFELT en ligne" });
});

app.use(notFound);
app.use(errorHandler);

setInterval(async () => {
  try {
    const enchereExpirees = await Auction.find({
      statut: "active",
      dateFin: { $lte: new Date() },
    });

    for (const enchere of enchereExpirees) {
      enchere.statut = "terminee";
      enchere.gagnant = enchere.meilleurOffrant;
      await enchere.save();

      io.to(`enchere_${enchere._id}`).emit("enchere_terminee", {
        enchereId: enchere._id,
        gagnant: enchere.gagnant,
        prixFinal: enchere.prixActuel,
      });

      console.log(`Enchere ${enchere._id} cloturee automatiquement`);
    }
  } catch (error) {
    console.error(
      "Erreur lors de la cloture automatique des encheres :",
      error.message,
    );
  }
}, 30000);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Serveur TIFELT demarre sur le port ${PORT}`);
});
