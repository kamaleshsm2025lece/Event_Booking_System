import mongoose from "mongoose";

const branchSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  city: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  phone: { type: String, default: "" },
  image: { type: String, default: "/event-hero.svg" },
  description: { type: String, default: "" },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Branch", branchSchema);
