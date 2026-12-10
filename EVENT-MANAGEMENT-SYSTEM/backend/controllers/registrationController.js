import Event from "../models/Event.js";
import Participant from "../models/Participant.js";
import Registration from "../models/Registration.js";

export async function getRegistrations(req, res) {
  try {
    const registrations = await Registration.find()
      .populate("event", "title date location capacity")
      .populate("participant", "name email phone")
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function createRegistration(req, res) {
  try {
    const { eventId, participantId } = req.body;
    const [event, participant] = await Promise.all([
      Event.findById(eventId),
      Participant.findById(participantId)
    ]);
    if (!event || !participant) {
      return res.status(404).json({ message: "Choose an existing event and participant." });
    }
    if (event.status !== "Upcoming") {
      return res.status(409).json({ message: "Only upcoming events can accept registrations." });
    }
    const confirmedCount = await Registration.countDocuments({ event: event._id, status: "Confirmed" });
    if (confirmedCount >= event.capacity) {
      return res.status(409).json({ message: "This event has reached its registration capacity." });
    }
    const registration = await Registration.create({ event: event._id, participant: participant._id });
    await registration.populate([
      { path: "event", select: "title date location capacity" },
      { path: "participant", select: "name email phone" }
    ]);
    res.status(201).json(registration);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This participant is already registered for that event." });
    res.status(400).json({ message: error.message });
  }
}

export async function updateRegistration(req, res) {
  try {
    const status = req.body.status;
    if (!["Confirmed", "Cancelled"].includes(status)) {
      return res.status(400).json({ message: "Status must be Confirmed or Cancelled." });
    }
    const current = await Registration.findById(req.params.id).populate("event", "capacity");
    if (!current) return res.status(404).json({ message: "Registration not found." });
    if (status === "Confirmed" && current.status !== "Confirmed") {
      const confirmedCount = await Registration.countDocuments({ event: current.event._id, status: "Confirmed" });
      if (confirmedCount >= current.event.capacity) {
        return res.status(409).json({ message: "This event has reached its registration capacity." });
      }
    }
    const registration = await Registration.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true })
      .populate("event", "title date location capacity")
      .populate("participant", "name email phone");
    if (!registration) return res.status(404).json({ message: "Registration not found." });
    res.json(registration);
  } catch {
    res.status(400).json({ message: "Invalid registration ID." });
  }
}

export async function deleteRegistration(req, res) {
  try {
    const registration = await Registration.findByIdAndDelete(req.params.id);
    if (!registration) return res.status(404).json({ message: "Registration not found." });
    res.json({ message: "Registration deleted." });
  } catch {
    res.status(400).json({ message: "Invalid registration ID." });
  }
}
