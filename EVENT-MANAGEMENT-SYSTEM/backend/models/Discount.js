import mongoose from "mongoose";

const discountSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  type: { type: String, enum: ["Percent", "Fixed"], default: "Percent" },
  amount: { type: Number, required: true, min: 1 },
  minimumSpend: { type: Number, default: 0, min: 0 },
  maxUses: { type: Number, default: 100, min: 1 },
  usedCount: { type: Number, default: 0, min: 0 },
  expiresAt: { type: String, default: "" },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Discount", discountSchema);
