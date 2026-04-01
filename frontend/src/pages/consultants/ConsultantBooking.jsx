import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Modal, Button, Label } from "flowbite-react";
import { TextInput, Textarea, Spinner } from "flowbite-react";
import Swal from "sweetalert2";

export default function ConsultantDetailsBooking() {
  const { id } = useParams();

  // States for consultant details
  const [consultant, setConsultant] = useState(null);
  const [loading, setLoading] = useState(true);

  // State for any existing booking by the current user for this consultant
  const [existingBooking, setExistingBooking] = useState(null);

  // Modal state for booking
  const [modalOpen, setModalOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Fetch consultant details on mount
  useEffect(() => {
    const fetchConsultant = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}consultants/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // Assuming the response returns consultant details under "consultant"
        setConsultant(response.data.consultant);
      } catch (error) {
        console.error("Error fetching consultant details:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch consultant details.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConsultant();
  }, [id]);

  // Fetch existing booking (if any) for this consultant by the current user
  useEffect(() => {
    const fetchExistingBooking = async () => {
      try {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user"))
          : null;
        if (!storedUser) return; // No logged-in user, skip

        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}consultantbooking/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        // Assuming response.data.bookings is an array of bookings,
        // find one where booking.user matches the logged-in user's _id.
        if (
          response.data &&
          response.data.bookings &&
          response.data.bookings.length > 0
        ) {
          const matchingBooking = response.data.bookings.find(
            (booking) => booking.user === storedUser._id
          );
          if (matchingBooking) {
            setExistingBooking(matchingBooking);
          } else {
            setExistingBooking(null);
          }
        }
      } catch (error) {
        console.error("Error fetching booking details:", error);
      }
    };

    if (id) fetchExistingBooking();
  }, [id]);

  // Handle booking submission
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!bookingDate || !bookingTime) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please select a booking date and time.",
      });
    }

    setBookingLoading(true);
    try {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user"))
        : null;

      const bookingData = {
        consultant: consultant._id,
        user: storedUser ? storedUser._id : null,
        bookingDate,
        bookingTime,
        message: bookingMessage,
        status: "Pending", // Default status
      };

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}consultantbooking`,
        bookingData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          title: "Booking Confirmed!",
          text: "Your booking has been created successfully.",
        });
        setModalOpen(false);
        setBookingDate("");
        setBookingTime("");
        setBookingMessage("");
        // Set the existing booking from the response (adjust key accordingly)
        setExistingBooking(response.data.booking);
      }
    } catch (error) {
      console.error("Error creating booking:", error);
      Swal.fire({
        icon: "error",
        title: "Booking Failed",
        text:
          error.response?.data?.message ||
          "Error creating booking. Please try again.",
      });
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="flex justify-center items-center h-96">
          <Spinner size="xl" />
        </div>
      </div>
    );
  }

  if (!consultant) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center mt-10">Consultant not found.</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen container mx-auto p-8">
      <div className="max-w-3xl mx-auto p-6 bg-white shadow-md rounded-md">
        <h2 className="text-3xl font-bold mb-4 text-center">
          Consultant Details
        </h2>
        <div className="w-96 h-auto mb-4 md:mb-0 md:mx-auto">
          <img
            src={consultant.profilePicture || "https://via.placeholder.com/150"}
            alt={consultant.name}
            className="w-full h-full object-cover rounded-lg  mx-auto"
          />
        </div>
        <div className="flex flex-col md:flex-row items-center">
          <div className="flex-1 space-y-2 mt-8">
            <p>
              <strong>Name:</strong> {consultant.name}
            </p>
            <p>
              <strong>Email:</strong> {consultant.email}
            </p>
            <p>
              <strong>Phone:</strong> {consultant.phone}
            </p>
            <p>
              <strong>Specialization:</strong> {consultant.specialization}
            </p>
            <p>
              <strong>Fee:</strong> ${consultant.fee}
            </p>
            <p>
              <strong>Availability:</strong>{" "}
              {consultant.availability ? "Available" : "Not Available"}
            </p>
            <p>
              <strong>Bio:</strong> {consultant.bio}
            </p>
          </div>
        </div>

        {/* Show booking details if an existing booking for this consultant by the current user is found */}
        {existingBooking ? (
          <div className="mt-6 p-4 border border-green-400 rounded-md">
            <p className="font-bold text-green-600">Already Booked</p>
            <p>
              <strong>Date:</strong>{" "}
              {new Date(existingBooking.bookingDate).toLocaleDateString()}
            </p>
            <p>
              <strong>Time:</strong> {existingBooking.bookingTime}
            </p>
            <p>
              <strong>Status:</strong> {existingBooking.status}
            </p>
            {existingBooking.message && (
              <p>
                <strong>Message:</strong> {existingBooking.message}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-6">
            <Button
              onClick={() => setModalOpen(true)}
              className="bg-orange-500 hover:bg-orange-600 w-full"
            >
              Book Consultant
            </Button>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <Modal show={modalOpen} onClose={() => setModalOpen(false)}>
        <Modal.Header>Book Consultant</Modal.Header>
        <Modal.Body>
          <form onSubmit={handleBookingSubmit}>
            <div className="mb-4">
              <Label htmlFor="bookingDate" value="Booking Date" />
              <TextInput
                id="bookingDate"
                type="date"
                required
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <Label htmlFor="bookingTime" value="Booking Time" />
              <TextInput
                id="bookingTime"
                type="time"
                required
                value={bookingTime}
                onChange={(e) => setBookingTime(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <Label htmlFor="bookingMessage" value="Message (Optional)" />
              <Textarea
                id="bookingMessage"
                placeholder="Enter any message (optional)"
                value={bookingMessage}
                onChange={(e) => setBookingMessage(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3 ">
              <Button
                color="gray"
                onClick={() => setModalOpen(false)}
                type="button"
                className="w-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={bookingLoading}
                className="w-full"
              >
                {bookingLoading ? <Spinner size="sm" /> : "Confirm Booking"}
              </Button>
            </div>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  );
}
