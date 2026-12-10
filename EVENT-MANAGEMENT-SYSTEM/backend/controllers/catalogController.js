import Branch from "../models/Branch.js";
import Venue from "../models/Venue.js";
import EventPackage from "../models/EventPackage.js";
import Review from "../models/Review.js";

export async function getCatalog(req, res) {
  try {
    const category = req.query.category;
    const filter = { active: true, ...(category && category !== "All" ? { category } : {}) };
    const [events, venues, branches, reviews] = await Promise.all([
      EventPackage.find(filter).sort({ featured: -1, title: 1 }),
      Venue.find({ active: true }).populate("branch", "name city address").sort({ name: 1 }),
      Branch.find({ active: true }).sort({ city: 1 }),
      Review.find({ approved: true }).sort({ createdAt: -1 }).limit(8)
    ]);
    res.json({ events, venues, branches, reviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function createReview(req, res) {
  try {
    const review = await Review.create({
      customerName: req.body.customerName,
      rating: Number(req.body.rating),
      comment: req.body.comment,
      category: req.body.category || "EventHub"
    });
    res.status(201).json({ message: "Thank you. Your review was submitted for approval.", review });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}
