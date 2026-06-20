import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Le client est obligatoire"],
    },
    items: [
      {
        produit: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        // On copie ces infos au moment de la commande
        // car le produit peut changer de prix apres
        nom: { type: String, required: true },
        image: { type: String },
        prix: { type: Number, required: true },
        quantite: { type: Number, required: true, default: 1 },
        artisan: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      },
    ],
    adresseLivraison: {
      nom: { type: String, required: true },
      adresse: { type: String, required: true },
      ville: { type: String, required: true },
      codePostal: { type: String },
      pays: { type: String, required: true, default: "Maroc" },
      telephone: { type: String },
    },
    prixTotal: {
      type: Number,
      required: true,
      default: 0,
    },
    fraisLivraison: {
      type: Number,
      default: 0,
    },
    statut: {
      type: String,
      enum: [
        "en_attente",
        "confirmee",
        "en_preparation",
        "expediee",
        "livree",
        "annulee",
      ],
      default: "en_attente",
    },
    historique: [
      {
        statut: { type: String },
        date: { type: Date, default: Date.now },
        commentaire: { type: String },
      },
    ],
    estPaye: {
      type: Boolean,
      default: false,
    },
    datePaiement: {
      type: Date,
    },
    methodePaiement: {
      type: String,
      default: "carte",
    },
  },
  {
    timestamps: true,
  },
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
