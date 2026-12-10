import { randomBytes } from "node:crypto";
import Booking from "../models/Booking.js";
import Branch from "../models/Branch.js";
import Discount from "../models/Discount.js";
import EventPackage from "../models/EventPackage.js";
import Venue from "../models/Venue.js";

const populateBooking = (query) => query
  .populate("eventPackage", "title category image")
  .populate("branch", "name city")
  .populate("venue", "name type capacity");

function publicBookingDetails(booking) {
  const data = booking.toObject();
  delete data.customerEmail;
  delete data.customerPhone;
  delete data.notes;
  return data;
}

export async function createBooking(req, res) {
  try {
    const {
      bookingType, eventPackageId, branchId, venueId, date, startTime, endTime,
      guestCount, customerName, customerEmail, customerPhone, notes, discountCode
    } = req.body;
    const people = Number(guestCount);
    if (!customerName?.trim() || !customerEmail?.trim() || !customerPhone?.trim() || !date || !startTime || !endTime || !Number.isInteger(people) || people < 1) {
      return res.status(400).json({ message: "Complete your contact details, date, time, and guest count." });
    }
    if (endTime <= startTime) return res.status(400).json({ message: "The end time must be later than the start time." });
    const startOfToday = new Date().toISOString().slice(0, 10);
    if (date < startOfToday) return res.status(400).json({ message: "Choose a date from today onward." });

    const [branch, venue, eventPackage] = await Promise.all([
      Branch.findOne({ _id: branchId, active: true }),
      Venue.findOne({ _id: venueId, active: true }),
      bookingType === "Event" ? EventPackage.findOne({ _id: eventPackageId, active: true }) : null
    ]);
    if (!branch || !venue || String(venue.branch) !== String(branch._id)) {
      return res.status(404).json({ message: "Choose an available location and venue." });
    }
    if (bookingType === "Event" && !eventPackage) return res.status(404).json({ message: "Choose an available event package." });
    if (bookingType === "Dining" && !["Restaurant", "Private dining"].includes(venue.type)) {
      return res.status(400).json({ message: "Choose a restaurant or private dining space for a dining reservation." });
    }
    if (bookingType === "Event" && eventPackage.venueTypes.length && !eventPackage.venueTypes.includes(venue.type)) {
      return res.status(400).json({ message: "Choose a space suited to this event experience." });
    }
    if (people > venue.capacity) return res.status(400).json({ message: `This venue accommodates up to ${venue.capacity} guests.` });
    if (bookingType === "Event" && eventPackage.capacity && people > eventPackage.capacity) {
      return res.status(400).json({ message: `This package accommodates up to ${eventPackage.capacity} guests.` });
    }

    const conflict = await Booking.exists({
      venue: venue._id,
      date,
      status: { $nin: ["Cancelled"] },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime }
    });
    if (conflict) return res.status(409).json({ message: "That venue is already booked for part of this time. Please choose another slot." });

    let subtotal = bookingType === "Dining" ? (venue.pricePerPerson || 0) * people : (eventPackage.startingPrice || venue.pricePerEvent || 0);
    let appliedCode = "";
    let discountToUse = null;
    if (discountCode?.trim()) {
      const code = discountCode.trim().toUpperCase();
      const discount = await Discount.findOne({ code, active: true });
      const today = new Date().toISOString().slice(0, 10);
      if (!discount || (discount.expiresAt && discount.expiresAt < today) || discount.usedCount >= discount.maxUses || subtotal < discount.minimumSpend) {
        return res.status(400).json({ message: "That discount code is invalid or does not meet its conditions." });
      }
      const reduction = discount.type === "Percent" ? subtotal * (discount.amount / 100) : discount.amount;
      subtotal = Math.max(0, Math.round(subtotal - reduction));
      appliedCode = discount.code;
      discountToUse = discount;
    }

    const bookingRef = `EH-${randomBytes(6).toString("hex").toUpperCase()}`;
    const booking = await Booking.create({
      bookingRef,
      qrPayload: bookingRef,
      bookingType: bookingType === "Dining" ? "Dining" : "Event",
      eventPackage: eventPackage?._id || null,
      branch: branch._id,
      venue: venue._id,
      date,
      startTime,
      endTime,
      guestCount: people,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      notes: notes || "",
      discountCode: appliedCode,
      totalAmount: subtotal
    });
    if (discountToUse) {
      const used = await Discount.findOneAndUpdate(
        { _id: discountToUse._id, active: true, usedCount: { $lt: discountToUse.maxUses } },
        { $inc: { usedCount: 1 } },
        { new: true }
      );
      if (!used) {
        await Booking.deleteOne({ _id: booking._id });
        return res.status(409).json({ message: "This discount code has just reached its use limit." });
      }
    }
    res.status(201).json(await populateBooking(Booking.findById(booking._id)));
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not create this booking." });
  }
}

export async function getBookings(req, res) {
  try { res.json(await populateBooking(Booking.find().sort({ date: 1, startTime: 1 }))); }
  catch (error) { res.status(500).json({ message: error.message }); }
}

export async function getPublicBooking(req, res) {
  try {
    const booking = await populateBooking(Booking.findOne({ bookingRef: req.params.reference.toUpperCase() }));
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    res.json(publicBookingDetails(booking));
  } catch (error) { res.status(400).json({ message: error.message }); }
}

export async function updateBooking(req, res) {
  try {
    const allowed = {};
    for (const key of ["status", "paymentStatus"]) if (req.body[key] !== undefined) allowed[key] = req.body[key];
    const booking = await populateBooking(Booking.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true }));
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    res.json(booking);
  } catch (error) { res.status(400).json({ message: error.message }); }
}

export async function deleteBooking(req, res) {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    res.json({ message: "Booking deleted." });
  } catch { res.status(400).json({ message: "Invalid booking ID." }); }
}

export async function demoPayment(req, res) {
  try {
    const booking = await Booking.findOne({ bookingRef: req.params.reference.toUpperCase() });
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    if (booking.paymentStatus === "Paid") return res.status(409).json({ message: "This demo booking is already paid." });
    if (booking.status === "Cancelled" || booking.status === "Completed") return res.status(409).json({ message: "This booking is no longer eligible for demo checkout." });
    booking.paymentStatus = "Paid";
    booking.status = "Confirmed";
    booking.paymentMethod = "Demo checkout (no real charge)";
    await booking.save();
    const updatedBooking = await populateBooking(Booking.findById(booking._id));
    res.json({ message: "Demo payment completed. No real payment was taken.", booking: publicBookingDetails(updatedBooking) });
  } catch (error) { res.status(400).json({ message: error.message }); }
}
