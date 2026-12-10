import Branch from "../models/Branch.js";
import Venue from "../models/Venue.js";
import EventPackage from "../models/EventPackage.js";
import Employee from "../models/Employee.js";
import EmployeeAssignment from "../models/EmployeeAssignment.js";
import Discount from "../models/Discount.js";
import Vendor from "../models/Vendor.js";
import Review from "../models/Review.js";
import NotificationLog from "../models/NotificationLog.js";
import Booking from "../models/Booking.js";

const resources = { branches: Branch, venues: Venue, "event-catalog": EventPackage, employees: Employee, assignments: EmployeeAssignment, discounts: Discount, vendors: Vendor, reviews: Review };
const population = {
  venues: ["branch", "name city"],
  employees: ["branch", "name city"],
  assignments: ["employee", "employeeId name role", "branch", "name city", "booking", "bookingRef date startTime"],
  vendors: ["branch", "name city"]
};

function getModel(req, res) {
  const Model = resources[req.params.resource];
  if (!Model) { res.status(404).json({ message: "Admin resource not found." }); return null; }
  return Model;
}

function populateResource(query, resource) {
  const fields = population[resource] || [];
  for (let index = 0; index < fields.length; index += 2) query = query.populate(fields[index], fields[index + 1]);
  return query;
}

export async function listResource(req, res) {
  const Model = getModel(req, res); if (!Model) return;
  try { res.json(await populateResource(Model.find().sort({ createdAt: -1 }), req.params.resource)); }
  catch (error) { res.status(500).json({ message: error.message }); }
}

export async function createResource(req, res) {
  const Model = getModel(req, res); if (!Model) return;
  try {
    if (req.params.resource === "assignments") {
      const { employee, booking, date, startTime, endTime } = req.body;
      if (!startTime || !endTime || endTime <= startTime) return res.status(400).json({ message: "The assignment end time must be later than its start time." });
      const staff = await Employee.findOne({ _id: employee, active: true });
      if (!staff) return res.status(404).json({ message: "Choose an active employee." });
      const overlapping = await EmployeeAssignment.exists({ employee, date, status: { $nin: ["Cancelled"] }, startTime: { $lt: endTime }, endTime: { $gt: startTime } });
      if (overlapping) return res.status(409).json({ message: "That employee already has an overlapping shift." });
      if (booking) {
        const linkedBooking = await Booking.findById(booking);
        if (!linkedBooking) return res.status(404).json({ message: "Choose an existing booking." });
        if (linkedBooking.date !== date) return res.status(400).json({ message: "The assignment date must match the booking date." });
      }
    }
    res.status(201).json(await Model.create(req.body));
  }
  catch (error) { res.status(error.code === 11000 ? 409 : 400).json({ message: error.code === 11000 ? "That record already exists." : error.message }); }
}

export async function updateResource(req, res) {
  const Model = getModel(req, res); if (!Model) return;
  try {
    const record = await populateResource(Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }), req.params.resource);
    if (!record) return res.status(404).json({ message: "Record not found." });
    res.json(record);
  } catch (error) { res.status(400).json({ message: error.message }); }
}

export async function deleteResource(req, res) {
  const Model = getModel(req, res); if (!Model) return;
  try {
    const resource = req.params.resource;
    const id = req.params.id;
    const dependencyChecks = {
      branches: () => Promise.all([
        Venue.exists({ branch: id }), Employee.exists({ branch: id }), Vendor.exists({ branch: id }), Booking.exists({ branch: id })
      ]),
      venues: () => Booking.exists({ venue: id }),
      "event-catalog": () => Booking.exists({ eventPackage: id }),
      employees: () => EmployeeAssignment.exists({ employee: id })
    };
    if (dependencyChecks[resource]) {
      const results = await dependencyChecks[resource]();
      const hasDependents = Array.isArray(results) ? results.some(Boolean) : Boolean(results);
      if (hasDependents) return res.status(409).json({ message: "This record is still in use. Move or remove its related records first." });
    }
    const record = await Model.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: "Record not found." });
    res.json({ message: "Record deleted." });
  } catch { res.status(400).json({ message: "Invalid record ID." }); }
}

export async function updateAssignmentStatus(req, res) {
  try {
    const update = { status: req.body.status };
    if (req.body.status === "Checked in") update.checkInAt = new Date();
    if (req.body.status === "Completed") update.checkOutAt = new Date();
    const assignment = await EmployeeAssignment.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true })
      .populate("employee", "employeeId name role").populate("branch", "name city");
    if (!assignment) return res.status(404).json({ message: "Assignment not found." });
    res.json(assignment);
  } catch (error) { res.status(400).json({ message: error.message }); }
}

export async function getNotifications(req, res) {
  try { res.json(await NotificationLog.find().sort({ createdAt: -1 }).limit(100)); }
  catch (error) { res.status(500).json({ message: error.message }); }
}

export async function previewNotification(req, res) {
  try {
    const channel = req.body.channel === "WhatsApp" ? "WhatsApp preview" : "Email preview";
    const notification = await NotificationLog.create({
      channel,
      recipient: req.body.recipient,
      subject: req.body.subject || "EventHub event update",
      message: req.body.message,
      status: "Preview ready"
    });
    res.status(201).json(notification);
  } catch (error) { res.status(400).json({ message: error.message }); }
}

export async function validateDiscount(req, res) {
  try {
    const code = String(req.body.code || "").trim().toUpperCase();
    const total = Number(req.body.total || 0);
    const discount = await Discount.findOne({ code, active: true });
    const today = new Date().toISOString().slice(0, 10);
    if (!discount || (discount.expiresAt && discount.expiresAt < today) || discount.usedCount >= discount.maxUses || total < discount.minimumSpend) {
      return res.status(400).json({ message: "This code is invalid or its requirements are not met." });
    }
    const amountOff = discount.type === "Percent" ? Math.round(total * discount.amount / 100) : discount.amount;
    res.json({ valid: true, code: discount.code, amountOff: Math.min(total, amountOff), newTotal: Math.max(0, total - amountOff) });
  } catch (error) { res.status(400).json({ message: error.message }); }
}
