import { useEffect, useState } from "react";
import axios from "axios";
import { Card, Button, Tooltip } from "flowbite-react";
import Swal from "sweetalert2"; // Import SweetAlert2
import { useNavigate } from "react-router-dom";

const FriendRequests = () => {
  const [friendRequests, setFriendRequests] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFriendRequests = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}users/friend-requests`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setFriendRequests(response.data);
      } catch (err) {
        setError("Failed to load friend requests");
      }
    };
    fetchFriendRequests();
  }, []);

  const acceptFriendRequest = async (friendId, requestDate) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}users/accept-friend-request`,
        { friendId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // Show SweetAlert success notification
      Swal.fire({
        title: "Success!",
        text: `Friend request accepted on ${requestDate}`,
        icon: "success",
        confirmButtonText: "Great",
      });
      setFriendRequests((prev) => prev.filter((request) => request._id !== friendId));
    } catch (err) {
      // Show SweetAlert error notification
      Swal.fire({
        title: "Oops...",
        text: "Failed to accept friend request",
        icon: "error",
        confirmButtonText: "Try Again",
      });
    }
  };

  // Function to format the date and time (e.g., "March 29, 2025, 3:00 PM")
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    };
    return date.toLocaleString("en-US", options);
  };

  return (
    <div className="mb-8 flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-700 dark:bg-slate-800">
      <div className="flex  justify-between">
        <h2 className="mb-6 text-3xl font-bold text-orange-500">
          Available Friend Requests
        </h2>
        <div>
          <button
            className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600"
            onClick={() => navigate("/chat")}
          >
            Start Chat
          </button>
        </div>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {friendRequests.length === 0 ? (
        <p className="text-gray-500 dark:text-slate-300">No pending friend requests</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {friendRequests.map((user) => {
            // Format the date when the request was sent
            const formattedDate = formatDate(user.createdAt);

            return (
              <Card key={user._id} className="shadow-md ">
                <div className="flex  justify-between">
                  <div className="flex gap-4">
                    <img
                      alt={user.fullName}
                      src={user.profilePicture}
                      className="w-16 h-16 rounded-full"
                    />
                    <div>
                      <h5 className="text-xl font-semibold">{user.fullName}</h5>
                      <p className="text-sm text-gray-400 mt-2">
                        Request Sent: {formattedDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex mt-4">
                    <Tooltip content="Accept Friend Request">
                      <Button
                        onClick={() =>
                          acceptFriendRequest(user._id, formattedDate)
                        }
                        className="w-full bg-blue-500 text-white hover:bg-blue-600"
                      >
                        Accept Request
                      </Button>
                    </Tooltip>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FriendRequests;
