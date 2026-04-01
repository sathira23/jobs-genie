import { useEffect, useState } from "react";
import io from "socket.io-client";
import { IoIosSend } from "react-icons/io";

const socket = io("http://localhost:5000"); 

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [receiverId, setReceiverId] = useState(null);
  const [friends, setFriends] = useState([]);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    const fetchUserId = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}users`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await response.json();
        setUserId(data._id);
      } catch (err) {
        console.error("Failed to fetch user ID:", err);
      }
    };

    fetchUserId();

    // Fetch friends from the server
    const fetchFriends = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}users/friends`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await response.json();
        setFriends(data);
      } catch (err) {
        console.error("Failed to fetch friends:", err);
      }
    };
    fetchFriends();

    // Set up socket listener for incoming messages
    socket.on("receiveMessage", (newMessage) => {
      setMessages((prevMessages) => [...prevMessages, newMessage]);
    });

    // Clean up the socket connection when the component unmounts
    return () => {
      socket.off("receiveMessage");
    };
  }, []);

  const fetchMessageHistory = async (friendId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}messages/${friendId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      setMessages(data);
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    }
  };

  const sendMessage = () => {
    if (receiverId && message.trim()) {
      const newMessage = {
        sender: userId,
        receiver: receiverId,
        content: message,
      };
      socket.emit("sendMessage", newMessage);

      setMessage("");
    } else {
      alert("Please select a friend and type a message.");
    }
  };

  const handleReceiverChange = (friendId) => {
    setReceiverId(friendId);
    setMessages([]); // Clear messages when a new friend is selected
    fetchMessageHistory(friendId); // Fetch message history for the selected friend
  };

  return (
    <div className="flex h-screen">
      {/* Left Sidebar: Friend List */}
      <div className="w-1/5 bg-gray-200 text-white p-4">
        <h2 className="text-2xl font-semibold mb-4 text-blue-500">
          My Friends
        </h2>
        <ul className="space-y-4 text-black text-lg">
          {friends.map((friend) => (
            <li
              key={friend._id}
              className="cursor-pointer hover:bg-gray-700 rounded"
              onClick={() => handleReceiverChange(friend._id)}
            >
              {friend.fullName}
            </li>
          ))}
        </ul>
      </div>

      {/* Right Side: Chat Box */}
      <div className="w-4/5 bg-white p-4">
        {receiverId ? (
          <>
            <h2 className="text-2xl font-semibold mb-4">Chat Box</h2>
            <div className="border border-gray-300 rounded-lg p-4 h-96 overflow-y-scroll mb-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`mb-2 ${
                    msg.sender === userId ? "text-right" : "text-left"
                  }`}
                >
                  <div
                    className={`inline-block p-2 rounded-lg ${
                      msg.sender === userId
                        ? "bg-blue-500 text-white"
                        : "bg-gray-200"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex space-x-2">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message"
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
              <button
                onClick={sendMessage}
                className="flex justify-center items-center bg-blue-500 text-white rounded-lg w-24"
              >
                <IoIosSend size={40} />
              </button>
            </div>
          </>
        ) : (
          <p className="text-center text-gray-500">
            Select a friend to start chatting
          </p>
        )}
      </div>
    </div>
  );
};

export default Chat;
