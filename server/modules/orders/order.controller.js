import asyncHandler from "express-async-handler";
import Order from "./order.model.js";
import Product from "../products/product.model.js";

// @desc    Creer une nouvelle commande
// @route   POST /api/orders
// @access  Prive - Client
const creerCommande = asyncHandler(async (req, res) => {
  const { items, adresseLivraison } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error("Aucun article dans la commande");
  }

  // Verifier le stock et calculer le total depuis la BD
  // (on ne fait pas confiance aux prix envoyes par le client)
  let prixTotal = 0;
  const itemsVerifies = [];

  for (const item of items) {
    const produit = await Product.findById(item.produit);

    if (!produit) {
      res.status(404);
      throw new Error(`Produit introuvable : ${item.produit}`);
    }

    if (produit.stock < item.quantite) {
      res.status(400);
      throw new Error(`Stock insuffisant pour : ${produit.nom}`);
    }

    prixTotal += produit.prix * item.quantite;

    itemsVerifies.push({
      produit: produit._id,
      nom: produit.nom,
      image: produit.images?.[0]?.url || "",
      prix: produit.prix,
      quantite: item.quantite,
      artisan: produit.artisan,
    });
  }

  const fraisLivraison = prixTotal > 2000 ? 0 : 150;

  const commande = await Order.create({
    client: req.user._id,
    items: itemsVerifies,
    adresseLivraison,
    prixTotal: prixTotal + fraisLivraison,
    fraisLivraison,
    historique: [{ statut: "en_attente", commentaire: "Commande creee" }],
  });

  // Diminuer le stock de chaque produit commande
  for (const item of itemsVerifies) {
    await Product.findByIdAndUpdate(item.produit, {
      $inc: { stock: -item.quantite },
    });
  }

  res.status(201).json(commande);
});

// @desc    Recuperer les commandes du client connecte
// @route   GET /api/orders/mes-commandes
// @access  Prive - Client
const getMesCommandes = asyncHandler(async (req, res) => {
  const commandes = await Order.find({ client: req.user._id })
    .sort({ createdAt: -1 })
    .populate("items.produit", "nom images");

  res.json(commandes);
});

// @desc    Recuperer une commande par ID
// @route   GET /api/orders/:id
// @access  Prive - Client proprietaire ou Artisan concerne ou Admin
const getCommandeParId = asyncHandler(async (req, res) => {
  const commande = await Order.findById(req.params.id)
    .populate("client", "prenom nom email")
    .populate("items.produit", "nom images")
    .populate("items.artisan", "prenom nom");

  if (!commande) {
    res.status(404);
    throw new Error("Commande introuvable");
  }

  const estClient = commande.client._id.toString() === req.user._id.toString();
  const estAdmin = req.user.role === "admin";
  const estArtisanConcerne = commande.items.some(
    (item) => item.artisan?.toString() === req.user._id.toString(),
  );

  if (!estClient && !estAdmin && !estArtisanConcerne) {
    res.status(403);
    throw new Error("Non autorise");
  }

  res.json(commande);
});

// @desc    Mettre a jour le statut d une commande
// @route   PUT /api/orders/:id/statut
// @access  Prive - Artisan ou Admin
const mettreAJourStatut = asyncHandler(async (req, res) => {
  const { statut, commentaire } = req.body;
  const commande = await Order.findById(req.params.id);

  if (!commande) {
    res.status(404);
    throw new Error("Commande introuvable");
  }

  const statutsValides = [
    "en_attente",
    "confirmee",
    "en_preparation",
    "expediee",
    "livree",
    "annulee",
  ];
  if (!statutsValides.includes(statut)) {
    res.status(400);
    throw new Error("Statut invalide");
  }

  commande.statut = statut;
  commande.historique.push({
    statut,
    commentaire: commentaire || "",
    date: new Date(),
  });

  if (statut === "livree") {
    commande.estPaye = true;
    commande.datePaiement = new Date();
  }

  const commandeMiseAJour = await commande.save();
  res.json(commandeMiseAJour);
});

// @desc    Recuperer les commandes recues par un artisan
// @route   GET /api/orders/artisan
// @access  Prive - Artisan
const getCommandesArtisan = asyncHandler(async (req, res) => {
  const commandes = await Order.find({
    "items.artisan": req.user._id,
  })
    .sort({ createdAt: -1 })
    .populate("client", "prenom nom email")
    .populate("items.produit", "nom images");

  res.json(commandes);
});

// @desc    Recuperer toutes les commandes (admin)
// @route   GET /api/orders
// @access  Prive - Admin
const getToutesCommandes = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limite = Number(req.query.limite) || 20;
  const skip = (page - 1) * limite;

  const total = await Order.countDocuments();
  const commandes = await Order.find()
    .sort({ createdAt: -1 })
    .populate("client", "prenom nom email")
    .skip(skip)
    .limit(limite);

  res.json({ commandes, page, pages: Math.ceil(total / limite), total });
});

export {
  creerCommande,
  getMesCommandes,
  getCommandeParId,
  mettreAJourStatut,
  getCommandesArtisan,
  getToutesCommandes,
};
