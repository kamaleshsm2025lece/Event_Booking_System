import Event from "../models/Event.js";
import Registration from "../models/Registration.js";

export async function getEvents(req, res) {
  try {
    res.json(await Event.find().sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function getEventById(req, res) {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch {
    res.status(400).json({ message: "Invalid event ID" });
  }
}

export async function createEvent(req, res) {
  try {
    const { title, date, location, capacity, description } = req.body;
    if (!title || !date || !location || !Number.isFinite(Number(capacity)) || Number(capacity) < 1) {
      return res.status(400).json({ message: "Provide a title, date, location and valid capacity." });
    }
    const event = await Event.create({ title, date, location, capacity: Number(capacity), description });
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function updateEvent(req, res) {
  try {
    if (req.body.capacity !== undefined) {
      const confirmedCount = await Registration.countDocuments({ event: req.params.id, status: "Confirmed" });
      if (Number(req.body.capacity) < confirmedCount) {
        return res.status(409).json({ message: `Capacity cannot be lower than the ${confirmedCount} confirmed registrations.` });
      }
    }
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteEvent(req, res) {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    await Registration.deleteMany({ event: event._id });
    res.json({ message: "Event deleted successfully" });
  } catch {
    res.status(400).json({ message: "Invalid event ID" });
  }
}
