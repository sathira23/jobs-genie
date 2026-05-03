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
    <div className="container mx-auto flex min-h-screen px-4 py-8">
      <div className="mx-auto w-full max-w-5xl rounded-lg border border-gray-200 bg-white p-6 shadow-xl dark:border-slate-600 dark:bg-slate-800">
        <h2 className="mb-6 text-center text-3xl font-extrabold tracking-wide text-orange-500 md:text-4xl">
          Consultant Details
        </h2>
        <div className="mx-auto mb-8 max-w-2xl overflow-hidden rounded-lg bg-slate-50 dark:bg-slate-900/70">
          <img
            src={consultant.profilePicture || "https://via.placeholder.com/150"}
            alt={consultant.name}
            className="h-72 w-full object-cover"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 text-base text-gray-700 dark:text-slate-200">
            <p className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/60">
              <strong className="text-gray-900 dark:text-white">Name:</strong>{" "}
              {consultant.name}
            </p>
            <p className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/60">
              <strong className="text-gray-900 dark:text-white">Email:</strong>{" "}
              {consultant.email}
            </p>
            <p className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/60">
              <strong className="text-gray-900 dark:text-white">Phone:</strong>{" "}
              {consultant.phone || "Not added"}
            </p>
            <p className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/60">
              <strong className="text-gray-900 dark:text-white">Specialization:</strong>{" "}
              {consultant.specialization || "Not added"}
            </p>
          </div>
          <div className="space-y-3 text-base text-gray-700 dark:text-slate-200">
            <p className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/60">
              <strong className="text-gray-900 dark:text-white">Fee:</strong>{" "}
              ${consultant.fee || 0}
            </p>
            <p className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/60">
              <strong className="text-gray-900 dark:text-white">Availability:</strong>{" "}
              {consultant.availability ? "Available" : "Not Available"}
            </p>
            <p className="rounded-lg bg-slate-50 p-3 leading-7 dark:bg-slate-900/60">
              <strong className="text-gray-900 dark:text-white">Bio:</strong>{" "}
              {consultant.bio || "Not added"}
            </p>
          </div>
        </div>

        {/* Show booking details if an existing booking for this consultant by the current user is found */}
        {existingBooking ? (
          <div className="mt-6 rounded-lg border border-green-400 bg-green-50 p-4 text-gray-800 dark:bg-green-950/40 dark:text-slate-100">
            <p className="font-bold text-green-700 dark:text-green-300">Already Booked</p>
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
              className="w-full bg-orange-500 text-base font-semibold hover:bg-orange-600"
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
