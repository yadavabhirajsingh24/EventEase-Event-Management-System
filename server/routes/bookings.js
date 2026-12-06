const router = require("express").Router();
const Booking = require("../models/Booking");
const Event = require("../models/Event");
const { authenticate, allow } = require("../middleware/auth");
router.use(authenticate);
router.post("/:eventId", allow("PARTICIPANT"), async (req, res) => {
  const event = await Event.findOneAndUpdate(
    { _id: req.params.eventId, status: "PUBLISHED", date: { $gt: new Date() }, $expr: { $lt: ["$bookedCount", "$capacity"] } },
    { $inc: { bookedCount: 1 } }, { new: true }
  );
  if (!event) return res.status(409).json({ message: "Event unavailable or fully booked" });
  try {
    const booking = await Booking.create({ event: event.id, participant: req.user.id });
    return res.status(201).json(await booking.populate("event"));
  } catch (e) {
    await Event.findByIdAndUpdate(event.id, { $inc: { bookedCount: -1 } });
    if (e.code === 11000) return res.status(409).json({ message: "You already have a booking for this event" });
    return res.status(500).json({ message: "Booking failed" });
  }
});
router.get("/mine", async (req, res) => {
  res.json(await Booking.find({ participant: req.user.id }).populate("event").sort({ createdAt: -1 }));
});
router.get("/event/:eventId", allow("SUPER_ADMIN", "ORGANISER"), async (req, res) => {
  res.json(await Booking.find({ event: req.params.eventId, status: "CONFIRMED" }).populate("participant", "name email"));
});
router.patch("/:id/cancel", async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, participant: req.user.id, status: "CONFIRMED" });
  if (!booking) return res.status(404).json({ message: "Active booking not found" });
  booking.status = "CANCELLED"; await booking.save();
  await Event.findByIdAndUpdate(booking.event, { $inc: { bookedCount: -1 } });
  res.json({ message: "Booking cancelled" });
});
module.exports = router;
