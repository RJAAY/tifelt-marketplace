import asyncHandler from "express-async-handler";
import Review from "./review.model.js";
import Product from "../products/product.model.js";
import Order from "../orders/order.model.js";
import User from "../auth/auth.model.js";

// Recalcule et sauvegarde la note moyenne d un produit
const recalculerNoteProduit = async (produitId) => {
  const avis = await Review.find({ produit: produitId });
  const nombreAvis = avis.length;
  const noteMoyenne =
    nombreAvis > 0 ? avis.reduce((acc, a) => acc + a.note, 0) / nombreAvis : 0;

  await Product.findByIdAndUpdate(produitId, {
    noteMoyenne: Math.round(noteMoyenne * 10) / 10,
    nombreAvis,
  });

  return { noteMoyenne, nombreAvis };
};

// Recalcule et sauvegarde la note moyenne d un artisan
// (moyenne de tous les avis sur tous ses produits)
const recalculerNoteArtisan = async (artisanId) => {
  const produitsArtisan = await Product.find({ artisan: artisanId }).select(
    "_id",
  );
  const idsProduits = produitsArtisan.map((p) => p._id);

  const avis = await Review.find({ produit: { $in: idsProduits } });
  const nombreAvis = avis.length;
  const noteMoyenne =
    nombreAvis > 0 ? avis.reduce((acc, a) => acc + a.note, 0) / nombreAvis : 0;

  await User.findByIdAndUpdate(artisanId, {
    "artisanProfil.noteMoyenne": Math.round(noteMoyenne * 10) / 10,
    "artisanProfil.nombreAvis": nombreAvis,
  });
};

// @desc    Recuperer les avis d un produit
// @route   GET /api/reviews/produit/:produitId
// @access  Public
const getAvisProduit = asyncHandler(async (req, res) => {
  const avis = await Review.find({ produit: req.params.produitId })
    .populate("client", "prenom nom")
    .sort({ createdAt: -1 });

  res.json(avis);
});

// @desc    Verifier si le client connecte peut laisser un avis sur un produit
// @route   GET /api/reviews/peut-noter/:produitId
// @access  Prive - Client
const peutNoter = asyncHandler(async (req, res) => {
  // Deja note ?
  const avisExistant = await Review.findOne({
    produit: req.params.produitId,
    client: req.user._id,
  });
  if (avisExistant) {
    return res.json({ peutNoter: false, raison: "deja_note" });
  }

  // A achete et recu le produit ?
  const commandeLivree = await Order.findOne({
    client: req.user._id,
    statut: "livree",
    "items.produit": req.params.produitId,
  });

  if (!commandeLivree) {
    return res.json({ peutNoter: false, raison: "pas_achete" });
  }

  res.json({ peutNoter: true, commandeId: commandeLivree._id });
});

// @desc    Creer un avis
// @route   POST /api/reviews
// @access  Prive - Client
const creerAvis = asyncHandler(async (req, res) => {
  const { produitId, commandeId, note, commentaire } = req.body;

  // Verifier que la commande appartient bien au client et est livree
  const commande = await Order.findOne({
    _id: commandeId,
    client: req.user._id,
    statut: "livree",
    "items.produit": produitId,
  });

  if (!commande) {
    res.status(403);
    throw new Error(
      "Vous ne pouvez noter que des produits que vous avez achetes et recus",
    );
  }

  // Verifier qu il n a pas deja note ce produit
  const avisExistant = await Review.findOne({
    produit: produitId,
    client: req.user._id,
  });
  if (avisExistant) {
    res.status(400);
    throw new Error("Vous avez deja laisse un avis pour ce produit");
  }

  const avis = await Review.create({
    produit: produitId,
    client: req.user._id,
    commande: commandeId,
    note: Number(note),
    commentaire,
  });

  const produit = await Product.findById(produitId);
  await recalculerNoteProduit(produitId);
  await recalculerNoteArtisan(produit.artisan);

  const avisPopule = await Review.findById(avis._id).populate(
    "client",
    "prenom nom",
  );

  res.status(201).json(avisPopule);
});

// @desc    Supprimer un avis (le client lui meme ou un admin)
// @route   DELETE /api/reviews/:id
// @access  Prive
const supprimerAvis = asyncHandler(async (req, res) => {
  const avis = await Review.findById(req.params.id);

  if (!avis) {
    res.status(404);
    throw new Error("Avis introuvable");
  }

  const estAuteur = avis.client.toString() === req.user._id.toString();
  if (!estAuteur && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Non autorise");
  }

  const produit = await Product.findById(avis.produit);
  await avis.deleteOne();

  if (produit) {
    await recalculerNoteProduit(produit._id);
    await recalculerNoteArtisan(produit.artisan);
  }

  res.json({ message: "Avis supprime" });
});

export { getAvisProduit, peutNoter, creerAvis, supprimerAvis };
