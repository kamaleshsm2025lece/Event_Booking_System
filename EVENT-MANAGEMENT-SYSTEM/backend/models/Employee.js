import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  email: { type: String, default: "", lowercase: true, trim: true },
  phone: { type: String, default: "" },
  skills: [{ type: String, trim: true }],
  branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", default: null },
  active: { type: Boolean, default: true }
}, { timestamps: true });

employeeSchema.pre("validate", function assignEmployeeId() {
  if (!this.employeeId) this.employeeId = `EMP-${randomUUID().slice(0, 8).toUpperCase()}`;
});

export default mongoose.model("Employee", employeeSchema);
