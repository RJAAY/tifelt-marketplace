import asyncHandler from "express-async-handler";
import Auction from "./auction.model.js";
import Bid from "./bid.model.js";
import Product from "../products/product.model.js";

// @desc    Recuperer toutes les encheres actives
// @route   GET /api/auctions
// @access  Public
const getEncheres = asyncHandler(async (req, res) => {
  const filtre = {};
  if (req.query.statut) filtre.statut = req.query.statut;

  const encheres = await Auction.find(filtre)
    .populate("produit", "nom images region matiere")
    .populate("meilleurOffrant", "prenom nom")
    .populate("artisan", "prenom nom")
    .sort({ dateFin: 1 });

  res.json(encheres);
});

// @desc    Recuperer une enchere par ID avec son historique d offres
// @route   GET /api/auctions/:id
// @access  Public
const getEnchereParId = asyncHandler(async (req, res) => {
  const enchere = await Auction.findById(req.params.id)
    .populate("produit")
    .populate("meilleurOffrant", "prenom nom")
    .populate("artisan", "prenom nom artisanProfil");

  if (!enchere) {
    res.status(404);
    throw new Error("Enchere introuvable");
  }

  const offres = await Bid.find({ enchere: enchere._id })
    .populate("client", "prenom nom")
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({ enchere, offres });
});

// @desc    Creer une nouvelle enchere
// @route   POST /api/auctions
// @access  Prive - Artisan
const creerEnchere = asyncHandler(async (req, res) => {
  const { produitId, prixDepart, incrementMin, dureeHeures } = req.body;

  const produit = await Product.findById(produitId);
  if (!produit) {
    res.status(404);
    throw new Error("Produit introuvable");
  }

  if (produit.artisan.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Vous n etes pas le proprietaire de ce produit");
  }

  const enchereExistante = await Auction.findOne({
    produit: produitId,
    statut: { $in: ["en_attente", "active"] },
  });
  if (enchereExistante) {
    res.status(400);
    throw new Error("Une enchere est deja active pour ce produit");
  }

  const dateFin = new Date();
  dateFin.setHours(dateFin.getHours() + Number(dureeHeures || 24));

  const enchere = await Auction.create({
    produit: produitId,
    artisan: req.user._id,
    prixDepart: Number(prixDepart),
    prixActuel: Number(prixDepart),
    incrementMin: Number(incrementMin || 50),
    dateFin,
    statut: "active",
  });

  // Marquer le produit comme etant en enchere
  produit.enEnchere = true;
  await produit.save();

  res.status(201).json(enchere);
});

// @desc    Placer une offre sur une enchere
// @route   POST /api/auctions/:id/offres
// @access  Prive - Client
const placerOffre = asyncHandler(async (req, res) => {
  const { montant } = req.body;
  const enchere = await Auction.findById(req.params.id);

  if (!enchere) {
    res.status(404);
    throw new Error("Enchere introuvable");
  }

  if (enchere.statut !== "active") {
    res.status(400);
    throw new Error("Cette enchere n est plus active");
  }

  if (new Date() > new Date(enchere.dateFin)) {
    res.status(400);
    throw new Error("Cette enchere est terminee");
  }

  if (enchere.artisan.toString() === req.user._id.toString()) {
    res.status(403);
    throw new Error("Vous ne pouvez pas encherir sur votre propre produit");
  }

  const montantMin = enchere.prixActuel + enchere.incrementMin;
  if (Number(montant) < montantMin) {
    res.status(400);
    throw new Error(`L offre doit etre d au moins ${montantMin} MAD`);
  }

  const offre = await Bid.create({
    enchere: enchere._id,
    client: req.user._id,
    montant: Number(montant),
  });

  enchere.prixActuel = Number(montant);
  enchere.meilleurOffrant = req.user._id;
  enchere.nombreOffres += 1;
  await enchere.save();

  const offrePopulee = await Bid.findById(offre._id).populate(
    "client",
    "prenom nom",
  );

  // req.io est injecte par le middleware Socket.io dans server.js
  if (req.io) {
    req.io.to(`enchere_${enchere._id}`).emit("nouvelle_offre", {
      enchereId: enchere._id,
      prixActuel: enchere.prixActuel,
      meilleurOffrant: {
        prenom: offrePopulee.client.prenom,
        nom: offrePopulee.client.nom,
      },
      nombreOffres: enchere.nombreOffres,
      offre: offrePopulee,
    });
  }

  res.status(201).json({ enchere, offre: offrePopulee });
});

// @desc    Cloturer une enchere manuellement (ou appele par le cron)
// @route   PUT /api/auctions/:id/cloturer
// @access  Prive - Artisan ou Admin
const cloturerEnchere = asyncHandler(async (req, res) => {
  const enchere = await Auction.findById(req.params.id);

  if (!enchere) {
    res.status(404);
    throw new Error("Enchere introuvable");
  }

  const estProprietaire =
    enchere.artisan.toString() === req.user._id.toString();
  if (!estProprietaire && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Non autorise");
  }

  enchere.statut = "terminee";
  enchere.gagnant = enchere.meilleurOffrant;
  await enchere.save();

  if (req.io) {
    req.io.to(`enchere_${enchere._id}`).emit("enchere_terminee", {
      enchereId: enchere._id,
      gagnant: enchere.gagnant,
      prixFinal: enchere.prixActuel,
    });
  }

  res.json(enchere);
});

// @desc    Recuperer les encheres de l'artisan connecté
// @route   GET /api/auctions/mes-encheres
// @access  Prive - Artisan
const getMesEncheres = asyncHandler(async (req, res) => {
  const encheres = await Auction.find({ artisan: req.user._id })
    .populate("produit", "nom images")
    .populate("meilleurOffrant", "prenom nom")
    .sort({ createdAt: -1 });

  res.json(encheres);
});

export {
  getEncheres,
  getEnchereParId,
  creerEnchere,
  placerOffre,
  cloturerEnchere,
  getMesEncheres,
};
