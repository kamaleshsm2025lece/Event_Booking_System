import dotenv from "dotenv";
import connectDB from "../config/db.js";
import mongoose from "mongoose";
import Branch from "../models/Branch.js";
import Venue from "../models/Venue.js";
import EventPackage from "../models/EventPackage.js";
import Employee from "../models/Employee.js";
import Vendor from "../models/Vendor.js";
import Discount from "../models/Discount.js";
import Review from "../models/Review.js";

dotenv.config();

const branchData = [
  { name: "EventHub Chennai", city: "Chennai", address: "12 ECR Coastal Road, Chennai", phone: "+91 44 4000 1212", description: "A sunlit seaside address for celebrations and long-table dining.", image: "/category-reception.svg" },
  { name: "EventHub Bengaluru", city: "Bengaluru", address: "88 Garden Boulevard, Bengaluru", phone: "+91 80 4000 2424", description: "A garden-inspired escape for thoughtful gatherings in the city.", image: "/category-wedding.svg" },
  { name: "EventHub Hyderabad", city: "Hyderabad", address: "5 Jubilee Terrace, Hyderabad", phone: "+91 40 4000 3636", description: "Warm hospitality, elegant rooms, and memorable evenings.", image: "/category-celebrity.svg" }
];

const categories = {
  Weddings: {
    image: "/category-wedding.svg", venues: ["Banquet hall", "Garden"], price: 425000,
    items: ["The Heirloom Wedding", "Garden Vows", "The Ivory Celebration", "A Palace-Inspired Wedding", "The Intimate Ceremony", "Sunset Wedding Soirée", "The Heritage Wedding", "A Modern Love Story", "The Grand Wedding Weekend", "Under-the-Stars Vows"]
  },
  Receptions: {
    image: "/category-reception.svg", venues: ["Banquet hall", "Garden"], price: 300000,
    items: ["The Grand Reception", "Golden Hour Reception", "The Champagne Evening", "Moonlit Garden Reception", "The Celebration Dinner", "The Classic Reception", "A Night in Bloom", "The Skyline Reception", "The Family Celebration", "The After-Party Edit"]
  },
  Birthdays: {
    image: "/category-birthday.svg", venues: ["Banquet hall", "Garden", "Private dining"], price: 85000,
    items: ["The Birthday Atelier", "Little Stars Party", "A Milestone Evening", "The Garden Birthday", "The Candlelight Dinner", "The Playful Party", "A Sweet Sixteen Soirée", "The Golden Birthday", "The Rooftop Celebration", "The Family Birthday Table"]
  },
  Business: {
    image: "/category-business.svg", venues: ["Conference room", "Banquet hall"], price: 65000,
    items: ["The Executive Meeting", "The Strategy Retreat", "The Leadership Summit", "The Product Launch", "The Boardroom Briefing", "The Annual Gathering", "The Creative Workshop", "The Client Appreciation Evening", "The Partner Forum", "The Founders’ Breakfast"]
  },
  Dining: {
    image: "/category-dining.svg", venues: ["Restaurant", "Private dining"], price: 1800,
    items: ["The Chef’s Seasonal Table", "Coastal Tasting Journey", "The Private Garden Supper", "A Candlelit Celebration", "The Family Sunday Table", "The Chef’s Counter Experience", "The Heritage Thali Evening", "The Long-Table Dinner", "The Chocolate & Coffee Soirée", "The Celebration Brunch"]
  },
  Celebrity: {
    image: "/category-celebrity.svg", venues: ["Banquet hall", "Garden"], price: 550000,
    items: ["The Star-Studded Gala", "The Red Carpet Evening", "The Music Icon Showcase", "The Silver-Screen Celebration", "The Fashion House Evening", "The Live Performance Night", "The Celebrity Chef Table", "The Spotlight Awards", "The Meet-the-Artist Soirée", "The Grand Charity Gala"]
  }
};

const employeeData = [
  ["EMP-1001", "Ananya Rao", "Event Director", "Chennai", ["Planning", "Client service"]],
  ["EMP-1002", "Karthik Iyer", "Venue Manager", "Chennai", ["Venue", "Operations"]],
  ["EMP-1003", "Meera Nair", "Guest Experience Lead", "Chennai", ["Guest service", "Dining"]],
  ["EMP-1004", "Arjun Menon", "Audio Visual Technician", "Chennai", ["Audio", "Lighting"]],
  ["EMP-1005", "Diya Shah", "Wedding Planner", "Bengaluru", ["Weddings", "Decor"]],
  ["EMP-1006", "Rahul Verma", "Banquet Captain", "Bengaluru", ["Service", "Dining"]],
  ["EMP-1007", "Nisha Reddy", "Catering Coordinator", "Bengaluru", ["Catering", "Vendor relations"]],
  ["EMP-1008", "Vikram Das", "Security Lead", "Bengaluru", ["Guest safety", "Celebrity events"]],
  ["EMP-1009", "Sara Khan", "Event Producer", "Hyderabad", ["Production", "Business"]],
  ["EMP-1010", "Aditya Rao", "Guest Experience Lead", "Hyderabad", ["Guest service", "VIP hosting"]],
  ["EMP-1011", "Pooja Thomas", "Florist & Decor Lead", "Hyderabad", ["Florals", "Decor"]],
  ["EMP-1012", "Dev Patel", "Operations Coordinator", "Hyderabad", ["Scheduling", "Logistics"]]
];

const vendorData = [
  ["Petal & Pine Studio", "Florist", "Isha Kapoor", "+91 90000 10001", "Floral installations and ceremony styling."],
  ["The Copper Ladle", "Catering", "Aarav Bose", "+91 90000 10002", "Regional menus and chef-led tasting tables."],
  ["Lumen House", "Audio & lighting", "Neel Joseph", "+91 90000 10003", "Warm architectural lighting and event sound."],
  ["Frame & Fable", "Photography", "Maya Sen", "+91 90000 10004", "Editorial event photography and portraits."],
  ["Marigold Moments", "Decor", "Tara Ramesh", "+91 90000 10005", "Thoughtful decor for intimate and grand events."],
  ["Salt & Saffron", "Catering", "Ibrahim Ali", "+91 90000 10006", "Contemporary Indian menus and live counters."],
  ["Cinematic Social", "Photography", "Kabir Das", "+91 90000 10007", "Short-form event films and highlight reels."],
  ["Velvet Sound Co.", "Audio & lighting", "Riya Nambiar", "+91 90000 10008", "Live-stage sound and small concert production."],
  ["The Table Edit", "Other", "Mira Anand", "+91 90000 10009", "Curated linens, tableware, and service details."]
];

const reviewData = [
  ["Priya & Dev", 5, "The team made our wedding feel personal from the first walk-through to the last dance.", "Weddings"],
  ["Rohan Mehta", 5, "A lovely setting and a beautifully paced evening. We could simply enjoy our guests.", "Receptions"],
  ["Asha Kumar", 5, "The private dining room was exactly right for our family celebration.", "Dining"],
  ["Northstar Studio", 4, "Thoughtful support for our leadership retreat and a very comfortable meeting space.", "Business"],
  ["Milan’s family", 5, "The birthday setup was joyful, warm, and full of little details.", "Birthdays"],
  ["An EventHub Guest", 5, "Everything felt organized and still wonderfully relaxed.", "Celebrity"]
];

async function seed() {
  await connectDB();
  const branches = [];
  for (const data of branchData) {
    branches.push(await Branch.findOneAndUpdate({ name: data.name }, { $setOnInsert: data }, { new: true, upsert: true, setDefaultsOnInsert: true }));
  }

  for (const branch of branches) {
    const venues = [
      { name: `${branch.city} Grand Ballroom`, type: "Banquet hall", capacity: 800, pricePerEvent: 475000, categories: ["Weddings", "Receptions", "Celebrity"], amenities: ["Stage", "Bridal suite", "AV system"] },
      { name: `${branch.city} Jasmine Garden`, type: "Garden", capacity: 350, pricePerEvent: 225000, categories: ["Weddings", "Receptions", "Birthdays", "Celebrity"], amenities: ["Outdoor stage", "Garden lights", "Rain plan"] },
      { name: `${branch.city} Executive Room`, type: "Conference room", capacity: 60, pricePerEvent: 75000, categories: ["Business"], amenities: ["Video conferencing", "Display", "Coffee service"] },
      { name: `${branch.city} The Dining Room`, type: "Restaurant", capacity: 120, pricePerPerson: 1850, categories: ["Dining", "Birthdays"], amenities: ["Chef’s menu", "Accessible seating"] },
      { name: `${branch.city} Chef’s Private Table`, type: "Private dining", capacity: 24, pricePerPerson: 3200, categories: ["Dining", "Birthdays"], amenities: ["Private service", "Tasting menu"] }
    ];
    for (const venue of venues) {
      await Venue.findOneAndUpdate({ branch: branch._id, name: venue.name }, { $setOnInsert: { ...venue, branch: branch._id, image: categories[venue.categories[0]]?.image || branch.image } }, { upsert: true, setDefaultsOnInsert: true });
    }
  }

  let packageCount = 0;
  for (const [category, group] of Object.entries(categories)) {
    for (const [index, title] of group.items.entries()) {
      const description = `${title} is thoughtfully hosted by our ${category.toLowerCase()} team, with a dedicated EventHub coordinator, curated service, and details tailored to your gathering.`;
      await EventPackage.findOneAndUpdate({ title }, { $setOnInsert: {
        title, category,
        subtitle: `${category} · a signature EventHub experience`,
        description,
        startingPrice: group.price + index * (category === "Dining" ? 125 : 12500),
        capacity: category === "Dining" ? 24 + (index % 4) * 12 : 120 + (index % 5) * 100,
        durationHours: category === "Dining" ? 2 : 5,
        venueTypes: group.venues,
        image: group.image,
        featured: index < 2,
        active: true
      } }, { upsert: true, setDefaultsOnInsert: true });
      packageCount += 1;
    }
  }

  for (const [employeeId, name, role, city, skills] of employeeData) {
    const branch = branches.find((item) => item.city === city);
    await Employee.findOneAndUpdate({ employeeId }, { $setOnInsert: { employeeId, name, role, email: `${employeeId.toLowerCase()}@eventhub.demo`, phone: "+91 90000 20000", skills, branch: branch?._id, active: true } }, { upsert: true, setDefaultsOnInsert: true });
  }
  for (const [name, category, contactName, phone, description] of vendorData) {
    await Vendor.findOneAndUpdate({ name }, { $setOnInsert: { name, category, contactName, phone, description, email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@vendor.demo`, active: true } }, { upsert: true, setDefaultsOnInsert: true });
  }
  const discountData = [
    { code: "WELCOME10", type: "Percent", amount: 10, minimumSpend: 25000, maxUses: 100 },
    { code: "GATHER5000", type: "Fixed", amount: 5000, minimumSpend: 50000, maxUses: 50 },
    { code: "DINE15", type: "Percent", amount: 15, minimumSpend: 3000, maxUses: 150 }
  ];
  for (const discount of discountData) await Discount.findOneAndUpdate({ code: discount.code }, { $setOnInsert: discount }, { upsert: true, setDefaultsOnInsert: true });
  for (const [customerName, rating, comment, category] of reviewData) await Review.findOneAndUpdate({ customerName, comment }, { $setOnInsert: { customerName, rating, comment, category, approved: true } }, { upsert: true, setDefaultsOnInsert: true });

  const counts = await Promise.all([Branch.countDocuments(), Venue.countDocuments(), EventPackage.countDocuments(), Employee.countDocuments(), Vendor.countDocuments()]);
  console.log(`Demo data ready: ${counts[0]} locations, ${counts[1]} venues, ${counts[2]} event experiences (${packageCount} included in this seed), ${counts[3]} employees, ${counts[4]} vendors.`);
}

seed().catch((error) => { console.error("Could not seed demo data:", error.message); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
