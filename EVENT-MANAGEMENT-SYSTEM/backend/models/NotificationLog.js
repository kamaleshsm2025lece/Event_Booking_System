import mongoose from "mongoose";

const notificationLogSchema = new mongoose.Schema({
  channel: { type: String, enum: ["Email preview", "WhatsApp preview"], required: true },
  recipient: { type: String, required: true },
  subject: { type: String, default: "" },
  message: { type: String, required: true },
  status: { type: String, enum: ["Preview ready", "Sent"], default: "Preview ready" },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null }
}, { timestamps: true });

export default mongoose.model("NotificationLog", notificationLogSchema);
