import express from "express";
import {
  getProduits,
  getProduitParId,
  creerProduit,
  modifierProduit,
  supprimerProduit,
  getMesProduits,
} from "./product.controller.js";
import { protect, autoriser } from "../../middleware/authMiddleware.js";

const router = express.Router();

// Routes publiques
router.get("/", getProduits);
router.get("/mes-produits", protect, autoriser("artisan"), getMesProduits);
router.get("/:id", getProduitParId);

// Routes privees - artisan seulement
// On utilise express.json() deja configure dans server.js
// Les images arrivent en base64 dans le body JSON
router.post("/", protect, autoriser("artisan"), creerProduit);
router.put("/:id", protect, autoriser("artisan"), modifierProduit);
router.delete("/:id", protect, autoriser("artisan", "admin"), supprimerProduit);

export default router;
