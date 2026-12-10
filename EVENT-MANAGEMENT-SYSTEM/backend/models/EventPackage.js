import mongoose from "mongoose";

const eventPackageSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, unique: true },
  category: { type: String, enum: ["Weddings", "Receptions", "Birthdays", "Business", "Dining", "Celebrity"], required: true },
  subtitle: { type: String, default: "" },
  description: { type: String, default: "" },
  startingPrice: { type: Number, default: 0, min: 0 },
  capacity: { type: Number, default: 100, min: 1 },
  durationHours: { type: Number, default: 4, min: 1 },
  venueTypes: [{ type: String }],
  image: { type: String, default: "/event-hero.svg" },
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("EventPackage", eventPackageSchema);
