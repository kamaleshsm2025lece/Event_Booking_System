import Participant from "../models/Participant.js";
import Registration from "../models/Registration.js";

export async function getParticipants(req, res) {
  try {
    res.json(await Participant.find().sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function createParticipant(req, res) {
  try {
    const { name, email, phone } = req.body;
    if (!name || !email || !phone) {
      return res.status(400).json({ message: "Name, email and phone are required." });
    }
    const participant = await Participant.create({ name, email, phone });
    res.status(201).json(participant);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "That email is already registered." });
    }
    res.status(400).json({ message: error.message });
  }
}

export async function deleteParticipant(req, res) {
  try {
    const participant = await Participant.findByIdAndDelete(req.params.id);
    if (!participant) return res.status(404).json({ message: "Participant not found" });
    await Registration.deleteMany({ participant: participant._id });
    res.json({ message: "Participant deleted successfully" });
  } catch {
    res.status(400).json({ message: "Invalid participant ID" });
  }
}
