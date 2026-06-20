import express from "express";
import {
  getAvisProduit,
  peutNoter,
  creerAvis,
  supprimerAvis,
} from "./review.controller.js";
import { protect, autoriser } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/produit/:produitId", getAvisProduit);
router.get("/peut-noter/:produitId", protect, autoriser("client"), peutNoter);
router.post("/", protect, autoriser("client"), creerAvis);
router.delete("/:id", protect, supprimerAvis);

export default router;
