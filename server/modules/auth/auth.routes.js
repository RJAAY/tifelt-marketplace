import express from "express";
import {
  inscrire,
  connecter,
  deconnecter,
  getProfil,
  getUtilisateurs,
  validerArtisan,
  modifierProfil,
  getProfilArtisanPublic,
  getArtisans,
} from "./auth.controller.js";
import { protect, autoriser } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.post("/inscription", inscrire);
router.post("/connexion", connecter);
router.post("/deconnexion", deconnecter);
router.get("/profil", protect, getProfil);
router.put("/profil", protect, modifierProfil);
router.get("/artisans", getArtisans);
router.get("/artisans/:id", getProfilArtisanPublic);
router.get("/utilisateurs", protect, autoriser("admin"), getUtilisateurs);
router.put(
  "/utilisateurs/:id/valider",
  protect,
  autoriser("admin"),
  validerArtisan,
);

export default router;
