import mongoose from "mongoose";

const venueSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", required: true },
  type: { type: String, enum: ["Banquet hall", "Garden", "Conference room", "Restaurant", "Private dining"], required: true },
  categories: [{ type: String, trim: true }],
  description: { type: String, default: "" },
  capacity: { type: Number, required: true, min: 1 },
  pricePerEvent: { type: Number, default: 0, min: 0 },
  pricePerPerson: { type: Number, default: 0, min: 0 },
  amenities: [{ type: String, trim: true }],
  image: { type: String, default: "/event-hero.svg" },
  active: { type: Boolean, default: true }
}, { timestamps: true });

venueSchema.index({ branch: 1, name: 1 }, { unique: true });

export default mongoose.model("Venue", venueSchema);
