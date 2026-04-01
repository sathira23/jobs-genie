const ConsultantBooking = require("../models/consultantbooking.model");
const mongoose = require("mongoose");

// Create a booking (User books a consultant)
exports.createBooking = async (req, res) => {
  try {
    const { consultant, user, bookingDate, bookingTime, message } = req.body;

    // Check if a booking already exists for the same consultant on the same date and time
    const existingBooking = await ConsultantBooking.findOne({
      consultant,
      bookingDate,
      bookingTime,
    });

    if (existingBooking) {
      return res.status(400).json({
        message:
          "This consultant is already booked for the selected date and time.",
      });
    }

    const newBooking = new ConsultantBooking({
      consultant,
      user,
      bookingDate,
      bookingTime,
      message,
      status: "Pending",
    });
    await newBooking.save();
    res
      .status(201)
      .json({ message: "Booking created successfully", booking: newBooking });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error creating booking", error: error.message });
  }
};

// Get all Bookings (Admin or Consultant view)
exports.getBookings = async (req, res) => {
  try {
    const bookings = await ConsultantBooking.find().populate("consultant user");
    res.status(200).json({ bookings });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching bookings", error: error.message });
  }
};

// Get Booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const { consultantId } = req.params;

    // Validate that the consultant ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(consultantId)) {
      return res.status(400).json({ message: "Invalid consultant ID" });
    }

    // Find all bookings where the consultant field matches the given consultantId
    const bookings = await ConsultantBooking.find({ consultant: consultantId });

    // Instead of returning 404, return an empty array if no bookings are found
    return res.status(200).json({ bookings: bookings || [] });
  } catch (error) {
    console.error("Error fetching bookings for consultant:", error);
    return res
      .status(500)
      .json({ message: "Error fetching bookings", error: error.message });
  }
};

// Update Booking (e.g., update status or booking details)
exports.updateBooking = async (req, res) => {
  try {
    const updatedBooking = await ConsultantBooking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedBooking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    res.status(200).json({
      message: "Booking updated successfully",
      booking: updatedBooking,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error updating booking", error: error.message });
  }
};

// Delete Booking (cancel booking)
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await ConsultantBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    await booking.deleteOne();
    res.status(200).json({ message: "Booking cancelled successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error deleting booking", error: error.message });
  }
};
