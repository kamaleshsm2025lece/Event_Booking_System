import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ["Catering", "Decor", "Photography", "Audio & lighting", "Florist", "Other"], required: true },
  contactName: { type: String, default: "" },
  email: { type: String, default: "", lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", default: null },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Vendor", vendorSchema);
