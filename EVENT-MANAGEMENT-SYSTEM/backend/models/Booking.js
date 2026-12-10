import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  bookingRef: { type: String, required: true, unique: true },
  qrPayload: { type: String, required: true, unique: true },
  bookingType: { type: String, enum: ["Event", "Dining"], required: true },
  eventPackage: { type: mongoose.Schema.Types.ObjectId, ref: "EventPackage", default: null },
  branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", required: true },
  venue: { type: mongoose.Schema.Types.ObjectId, ref: "Venue", required: true },
  date: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  guestCount: { type: Number, required: true, min: 1 },
  customerName: { type: String, required: true, trim: true },
  customerEmail: { type: String, required: true, lowercase: true, trim: true },
  customerPhone: { type: String, required: true, trim: true },
  notes: { type: String, default: "" },
  discountCode: { type: String, default: "" },
  totalAmount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["Requested", "Confirmed", "Cancelled", "Completed"], default: "Requested" },
  paymentStatus: { type: String, enum: ["Unpaid", "Paid", "Refunded"], default: "Unpaid" },
  paymentMethod: { type: String, default: "Demo checkout" }
}, { timestamps: true });

bookingSchema.index({ venue: 1, date: 1, startTime: 1, endTime: 1 });

export default mongoose.model("Booking", bookingSchema);
