import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Spinner } from "flowbite-react";
import { IoIosSend } from "react-icons/io";
import { FiTrash2 } from "react-icons/fi";
import Swal from "sweetalert2";

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [receiverId, setReceiverId] = useState(null);
  const [friends, setFriends] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const socketRef = useRef(null);
  const messageBoxRef = useRef(null);
  const receiverIdRef = useRef(null);
  const userIdRef = useRef(null);
  const currentUser = useMemo(
    () =>
      localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user"))
        : null,
    []
  );
  const selectedFriend = friends.find((friend) => friend._id === receiverId);

  useEffect(() => {
    receiverIdRef.current = receiverId;
  }, [receiverId]);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  useEffect(() => {
    if (currentUser?.roleType !== "User") {
      return;
    }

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
        setLoadingFriends(true);
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}users/friends`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await response.json();
        if (Array.isArray(data)) {
          setFriends(data);
        } else {
          setFriends([]);
        }
      } catch (err) {
        console.error("Failed to fetch friends:", err);
      } finally {
        setLoadingFriends(false);
      }
    };
    fetchFriends();

    const socketModuleUrl = `${import.meta.env.VITE_API_BASE_URL}`.replace(
      /\/api\/?$/,
      ""
    );
    import("socket.io-client").then(({ io }) => {
      socketRef.current = io(socketModuleUrl, {
        transports: ["websocket", "polling"],
      });

      socketRef.current.on("receiveMessage", (newMessage) => {
        setMessages((prevMessages) => {
          const isForOpenChat =
            (newMessage.sender === receiverIdRef.current &&
              newMessage.receiver === userIdRef.current) ||
            (newMessage.sender === userIdRef.current &&
              newMessage.receiver === receiverIdRef.current);

          if (!isForOpenChat) {
            return prevMessages;
          }

          const alreadyExists = prevMessages.some(
            (msg) => msg._id && newMessage._id && msg._id === newMessage._id
          );
          return alreadyExists ? prevMessages : [...prevMessages, newMessage];
        });
      });
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.off("receiveMessage");
        socketRef.current.disconnect();
      }
    };
  }, [currentUser?.roleType]);

  useEffect(() => {
    if (messageBoxRef.current) {
      messageBoxRef.current.scrollTop = messageBoxRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchMessageHistory = async (friendId) => {
    const token = localStorage.getItem("token");
    try {
      setLoadingMessages(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}messages/${friendId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const sendMessage = () => {
    if (receiverId && message.trim() && socketRef.current) {
      const newMessage = {
        sender: userId,
        receiver: receiverId,
        content: message,
      };
      socketRef.current.emit("sendMessage", newMessage);

      setMessage("");
    } else {
      alert("Please select a friend and type a message.");
    }
  };

  const handleReceiverChange = (friendId) => {
    setReceiverId(friendId);
    setMessages([]);
    fetchMessageHistory(friendId);
  };

  const handleDeleteChat = async () => {
    if (!receiverId) return;

    const result = await Swal.fire({
      icon: "warning",
      title: "Delete chat?",
      text: "This will remove all messages in this conversation.",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#ef4444",
    });

    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}messages/${receiverId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete chat");
      }

      setMessages([]);
      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Chat deleted successfully.",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: "Could not delete this chat.",
      });
    }
  };

  if (currentUser?.roleType !== "User") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="rounded-2xl border border-slate-700 bg-slate-800/90 p-8 text-center text-slate-100 shadow-xl">
          Chat is only available for user accounts.
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen gap-6 bg-transparent px-4 py-8">
      <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900/70 p-5 shadow-xl backdrop-blur-md">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">My Friends</h2>
          <span className="rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-sm font-semibold text-orange-300">
            {friends.length}
          </span>
        </div>

        {loadingFriends ? (
          <div className="flex h-40 items-center justify-center">
            <Spinner size="xl" />
          </div>
        ) : friends.length === 0 ? (
          <p className="text-slate-300">No friends yet.</p>
        ) : (
          <ul className="space-y-3">
            {friends.map((friend) => (
              <li
                key={friend._id}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  receiverId === friend._id
                    ? "border-orange-400 bg-orange-500/10 shadow-lg shadow-orange-900/10"
                    : "border-slate-700 bg-slate-800/80 hover:border-slate-500 hover:bg-slate-800"
                }`}
                onClick={() => handleReceiverChange(friend._id)}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={friend.profilePicture}
                    alt={friend.fullName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold text-white">
                      {friend.fullName}
                    </p>
                    <p className="truncate text-sm text-slate-300">{friend.email}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex-1 rounded-2xl border border-slate-700 bg-slate-900/70 p-5 shadow-xl backdrop-blur-md">
        {receiverId ? (
          <>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedFriend?.profilePicture}
                  alt={selectedFriend?.fullName}
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-orange-400/40"
                />
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {selectedFriend?.fullName}
                  </h2>
                  <p className="text-sm text-slate-300">{selectedFriend?.email}</p>
                </div>
              </div>
              <Button
                onClick={handleDeleteChat}
                className="border border-red-400/40 bg-red-500/10 px-4 text-red-200 hover:bg-red-500/20"
              >
                <span className="flex items-center gap-2">
                  <FiTrash2 />
                  Delete Chat
                </span>
              </Button>
            </div>

            <div
              ref={messageBoxRef}
              className="mb-4 h-[28rem] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-800/80 p-4"
            >
              {loadingMessages ? (
                <div className="flex h-full items-center justify-center">
                  <Spinner size="xl" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full items-center justify-center text-slate-300">
                  No messages yet. Start the conversation.
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={msg._id || index}
                    className={`mb-3 ${
                      msg.sender === userId ? "text-right" : "text-left"
                    }`}
                  >
                    <div
                      className={`inline-block max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                        msg.sender === userId
                          ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
                          : "bg-slate-700 text-slate-100"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-end gap-3">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message"
                className="min-h-[4.5rem] w-full rounded-2xl border border-slate-700 bg-slate-800 p-4 text-white outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
              />
              <button
                onClick={sendMessage}
                className="flex h-16 w-20 items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-900/20 transition hover:brightness-110"
              >
                <IoIosSend size={40} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex h-full min-h-[32rem] items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-800/60 p-8 text-center text-slate-300">
            Select a friend to start chatting.
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
