const router = require("express").Router();
const Event = require("../models/Event");
const { authenticate, allow } = require("../middleware/auth");
router.get("/", async (req, res) => {
  const filter = req.query.all === "true" ? {} : { status: "PUBLISHED" };
  res.json(await Event.find(filter).populate("createdBy", "name").sort({ date: 1 }));
});
router.post("/", authenticate, allow("SUPER_ADMIN", "ORGANISER"), async (req, res) => {
  try {
    const { title, description, venue, date, capacity, status } = req.body;
    if (!title || !description || !venue || !date || !Number.isInteger(Number(capacity)) || Number(capacity) < 1)
      return res.status(400).json({ message: "Enter all event details and a valid capacity" });
    const event = await Event.create({ title, description, venue, date, capacity: Number(capacity),
      status: ["DRAFT", "PUBLISHED"].includes(status) ? status : "DRAFT", createdBy: req.user.id });
    res.status(201).json(event);
  } catch { res.status(400).json({ message: "Invalid event details" }); }
});
router.put("/:id", authenticate, allow("SUPER_ADMIN", "ORGANISER"), async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });
  if (req.user.role !== "SUPER_ADMIN" && String(event.createdBy) !== req.user.id)
    return res.status(403).json({ message: "You can only edit your own events" });
  if (req.body.capacity !== undefined && Number(req.body.capacity) < event.bookedCount)
    return res.status(400).json({ message: "Capacity cannot be lower than confirmed bookings" });
  const allowed = ["title", "description", "venue", "date", "capacity", "status"];
  allowed.forEach(k => { if (req.body[k] !== undefined) event[k] = req.body[k]; });
  await event.save(); res.json(event);
});
router.delete("/:id", authenticate, allow("SUPER_ADMIN", "ORGANISER"), async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });
  if (req.user.role !== "SUPER_ADMIN" && String(event.createdBy) !== req.user.id)
    return res.status(403).json({ message: "You can only delete your own events" });
  if (event.bookedCount > 0) return res.status(400).json({ message: "Cancel the event instead; it has bookings" });
  await event.deleteOne(); res.json({ message: "Event deleted" });
});
module.exports = router;
