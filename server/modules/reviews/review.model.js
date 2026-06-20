import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    produit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    commande: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    note: {
      type: Number,
      required: [true, "La note est obligatoire"],
      min: 1,
      max: 5,
    },
    commentaire: {
      type: String,
      required: [true, "Le commentaire est obligatoire"],
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  },
);

// Un client ne peut laisser qu un seul avis par produit achete
reviewSchema.index({ produit: 1, client: 1 }, { unique: true });

const Review = mongoose.model("Review", reviewSchema);

export default Review;
