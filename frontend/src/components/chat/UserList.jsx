/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import axios from "axios";
import { Button, Card, Tooltip } from "flowbite-react";
import Swal from "sweetalert2";

const dedupeById = (items = []) => {
  const seen = new Set();
  return items.filter((item) => {
    const key = item?._id;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const UserRequests = () => {
  const [users, setUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [error, setError] = useState("");
  const [userDetails, setUserDetails] = useState(null);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}users`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data) {
          setUserDetails(response.data);
          setFriends(dedupeById(response.data.friends || []));
          setFriendRequests([
            ...new Set((response.data.friendRequests || []).map((id) => id.toString())),
          ]);
        }
      } catch (err) {
        setError("Failed to load user details");
      }
    };

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}users/all`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (Array.isArray(response.data)) {
          setUsers(dedupeById(response.data));
        } else {
          setError("Invalid data received.");
        }
      } catch (err) {
        setError("Failed to load users");
      }
    };

    fetchUserDetails();
    fetchUsers();
  }, []);

  const sendFriendRequest = async (friendId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}users/send-friend-request`,
        { friendId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      Swal.fire({
        title: "Success!",
        text: "Friend request sent!",
        icon: "success",
        confirmButtonText: "Cool",
      });
      setFriendRequests((prev) => [...new Set([...prev, friendId])]);
    } catch (err) {
      Swal.fire({
        title: "Oops...",
        text: "Failed to send friend request",
        icon: "error",
        confirmButtonText: "Try Again",
      });
    }
  };

  // Filter out friends and pending requests from the rest of the users
  const otherUsers = users.filter(
    (user) =>
      !friends.some((friend) => friend._id === user._id) && // Not a friend
      !friendRequests.some((request) => request.toString() === user._id) && // Not a pending request
      user._id !== userDetails?._id // Exclude the current user
  );

  return (
    <div className="mb-8 flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-700 dark:bg-slate-800">
      <h2 className="text-3xl font-bold mb-4 text-orange-500">Available Users</h2>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {/* Friend List Section */}
      <h3 className="text-2xl font-semibold mb-2 text-green-500">Friends</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {friends.length > 0 ? (
          friends.map((user) => (
            <Card key={user._id} className="shadow-md">
              <div className="flex  justify-between">
                <div className="flex gap-4">
                  <img
                    alt={user.fullName}
                    src={user.profilePicture}
                    className="w-16 h-16 rounded-full"
                  />
                  <div>
                    <h5 className="text-xl font-semibold">{user.fullName}</h5>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Friends Count: {user.friends ? user.friends.length : 0}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <p className="text-gray-500 dark:text-slate-300">No friends found</p>
        )}
      </div>

      {/* Pending Friend Requests Section */}
      <h3 className="text-2xl font-semibold mt-6 mb-2 text-yellow-500">
        Pending Friend Requests
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {friendRequests.length > 0 ? (
          friendRequests.map((userId) => {
            const user = users.find((u) => u._id === userId);
            return user ? (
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
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </div>
              </Card>
            ) : null;
          })
        ) : (
          <p className="text-gray-500 dark:text-slate-300">No pending friend requests</p>
        )}
      </div>

      {/* Non-Friends Section */}
      <h3 className="text-2xl font-semibold mt-6 mb-2 text-green-500">
        Suggestions
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        {otherUsers.map((user) => (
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
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>
              <div className="flex mt-4">
                <Tooltip content="Accept Friend Request">
                  <Button
                    onClick={() => sendFriendRequest(user._id)}
                    className="w-full bg-orange-500 text-white hover:bg-orange-600"
                  >
                    Send Friend Request
                  </Button>
                </Tooltip>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default UserRequests;
