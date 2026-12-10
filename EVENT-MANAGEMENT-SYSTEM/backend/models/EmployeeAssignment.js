import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null },
  branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", required: true },
  date: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  duty: { type: String, required: true, trim: true },
  status: { type: String, enum: ["Assigned", "Checked in", "Completed", "Cancelled"], default: "Assigned" },
  checkInAt: { type: Date, default: null },
  checkOutAt: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model("EmployeeAssignment", assignmentSchema);
