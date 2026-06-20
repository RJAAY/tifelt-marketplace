import mongoose from "mongoose";

const bidSchema = new mongoose.Schema(
  {
    enchere: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auction",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    montant: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Bid = mongoose.model("Bid", bidSchema);

export default Bid;
