import mongoose from "mongoose";

const auctionSchema = new mongoose.Schema(
  {
    produit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Le produit est obligatoire"],
      unique: true, // un produit ne peut avoir qu une seule enchere active
    },
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    prixDepart: {
      type: Number,
      required: [true, "Le prix de depart est obligatoire"],
      min: 0,
    },
    prixActuel: {
      type: Number,
      required: true,
    },
    incrementMin: {
      type: Number,
      default: 50, // increment minimum entre deux offres
    },
    dateDebut: {
      type: Date,
      default: Date.now,
    },
    dateFin: {
      type: Date,
      required: [true, "La date de fin est obligatoire"],
    },
    statut: {
      type: String,
      enum: ["en_attente", "active", "terminee", "annulee"],
      default: "active",
    },
    meilleurOffrant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    nombreOffres: {
      type: Number,
      default: 0,
    },
    gagnant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Auction = mongoose.model("Auction", auctionSchema);

export default Auction;
