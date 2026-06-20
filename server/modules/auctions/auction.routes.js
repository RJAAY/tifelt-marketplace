import express from "express";
import {
  getEncheres,
  getEnchereParId,
  creerEnchere,
  placerOffre,
  cloturerEnchere,
  getMesEncheres,
} from "./auction.controller.js";
import { protect, autoriser } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getEncheres);
router.get("/mes-encheres", protect, autoriser("artisan"), getMesEncheres);
router.get("/:id", getEnchereParId);
router.post("/", protect, autoriser("artisan"), creerEnchere);
router.post("/:id/offres", protect, autoriser("client"), placerOffre);
router.put(
  "/:id/cloturer",
  protect,
  autoriser("artisan", "admin"),
  cloturerEnchere,
);

export default router;
