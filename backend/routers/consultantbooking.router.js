const express = require("express");
const router = express.Router();
const authenticateUser = require("../middleware/authMiddleware");
const bookingController = require("../controllers/consultantbooking.controller");

// Consultant Booking operations
router.post("/", authenticateUser, bookingController.createBooking);

// Get all bookings
router.get("/", authenticateUser, bookingController.getBookings);

// Get booking by ID
router.get("/:consultantId", authenticateUser, bookingController.getBookingById);

// Update booking details or status
router.put("/:id", authenticateUser, bookingController.updateBooking);

// Delete a booking
router.delete("/:id", authenticateUser, bookingController.deleteBooking);

module.exports = router;
