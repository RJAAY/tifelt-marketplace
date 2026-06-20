import express from "express";
import {
  creerCommande,
  getMesCommandes,
  getCommandeParId,
  mettreAJourStatut,
  getCommandesArtisan,
  getToutesCommandes,
} from "./order.controller.js";
import { protect, autoriser } from "../../middleware/authMiddleware.js";

const router = express.Router();

// Toutes les routes necessitent d etre connecte
router.use(protect);

router.post("/", autoriser("client"), creerCommande);
router.get("/mes-commandes", autoriser("client"), getMesCommandes);
router.get("/artisan", autoriser("artisan"), getCommandesArtisan);
router.get("/", autoriser("admin"), getToutesCommandes);
router.get("/:id", getCommandeParId);
router.put("/:id/statut", autoriser("artisan", "admin"), mettreAJourStatut);

export default router;
