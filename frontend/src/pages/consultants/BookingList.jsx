import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import { Spinner, Select } from "flowbite-react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function BookingList() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch bookings for the logged-in consultant on component mount
  useEffect(() => {
    const fetchBookings = async () => {
      const token = localStorage.getItem("token");
      // Get logged-in consultant details from localStorage:
      const consultant = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user"))
        : null;
      if (!consultant || consultant.roleType !== "Consultant") {
        // Optionally, you could redirect if there's a role mismatch.
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}consultantbooking/${
            consultant._id
          }`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        // Assuming response.data.bookings holds the array of bookings
        setBookings(response.data.bookings);
      } catch (error) {
        console.error("Error fetching bookings:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch bookings.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  // Inline update function for status change
  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}consultantbooking/${bookingId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Status Updated",
          text: "Booking status has been updated.",
        });
        // Update the specific booking in state with the new status
        setBookings((prevBookings) =>
          prevBookings.map((booking) =>
            booking._id === bookingId
              ? { ...booking, status: newStatus }
              : booking
          )
        );
      }
    } catch (error) {
      console.error("Error updating status:", error);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Error updating booking status. Please try again.",
      });
    }
  };

  // Handler for deleting a booking
  const handleDelete = (bookingId) => {
    Swal.fire({
      title: "Are you sure you want to delete this booking?",
      text: "Once deleted, this booking cannot be recovered!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem("token");
          await axios.delete(
            `${
              import.meta.env.VITE_API_BASE_URL
            }consultantbooking/${bookingId}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          Swal.fire("Deleted!", "The booking has been deleted.", "success");
          // Remove the deleted booking from the state
          setBookings((prevBookings) =>
            prevBookings.filter((booking) => booking._id !== bookingId)
          );
        } catch (error) {
          console.error("Error deleting booking:", error);
          Swal.fire("Error!", "Failed to delete the booking.", "error");
        }
      }
    });
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        My Bookings
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />
      {loading ? (
        <div className="flex justify-center items-center h-96">
          <Spinner size="xl" />
        </div>
      ) : bookings.length > 0 ? (
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border text-left">Booking Date</th>
              <th className="py-2 px-4 border text-left">Booking Time</th>
              <th className="py-2 px-4 border text-left">Message</th>
              <th className="py-2 px-4 border text-left">Status</th>
              <th className="py-2 px-4 border text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking._id}>
                <td className="py-2 px-4 border">
                  {new Date(booking.bookingDate).toLocaleDateString()}
                </td>
                <td className="py-2 px-4 border">{booking.bookingTime}</td>
                <td className="py-2 px-4 border">
                  {booking.message ? booking.message : "-"}
                </td>
                <td className="py-2 px-4 border">
                  <Select
                    value={booking.status}
                    onChange={(e) =>
                      handleStatusChange(booking._id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Completed">Completed</option>
                  </Select>
                </td>
                <td className="py-2 px-4 border">
                  <button
                    onClick={() => handleDelete(booking._id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-center text-gray-500">No bookings found.</p>
      )}
    </DashboardLayout>
  );
}
