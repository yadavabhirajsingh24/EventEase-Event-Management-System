const router = require("express").Router();
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { authenticate, allow } = require("../middleware/auth");
router.get("/", authenticate, allow("SUPER_ADMIN", "ORGANISER"), async (_req, res) => {
  const [totalEvents, publishedEvents, confirmedBookings, events] = await Promise.all([
    Event.countDocuments(), Event.countDocuments({ status: "PUBLISHED" }),
    Booking.countDocuments({ status: "CONFIRMED" }),
    Event.find().select("title capacity bookedCount status date").sort({ date: 1 })
  ]);
  res.json({ totalEvents, publishedEvents, confirmedBookings,
    availableSeats: events.reduce((sum, e) => sum + Math.max(0, e.capacity - e.bookedCount), 0), events });
});
module.exports = router;
