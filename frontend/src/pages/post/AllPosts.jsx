import { useState, useEffect } from "react";
import axios from "axios";
import { Card, Spinner } from "flowbite-react";
import Swal from "sweetalert2";
import { FaTrashAlt } from "react-icons/fa";

export default function AllPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  // Get logged-in user from localStorage and then fetch posts
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
      ? JSON.parse(localStorage.getItem("user"))
      : null;
    setCurrentUser(storedUser);

    const fetchPosts = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}posts`,
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : undefined,
            },
          }
        );
        // Assuming response.data.posts is the array of posts
        setPosts(response.data.posts);
      } catch (error) {
        console.error("Error fetching posts:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch posts.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Handler for deleting a post with confirmation
  const handleDeletePost = (postId) => {
    Swal.fire({
      title: "Are you sure you want to delete this post?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem("token");
          await axios.delete(
            `${import.meta.env.VITE_API_BASE_URL}posts/${postId}`,
            {
              headers: { Authorization: token ? `Bearer ${token}` : undefined },
            }
          );
          Swal.fire("Deleted!", "The post has been deleted.", "success");
          // Remove the deleted post from state
          setPosts((prevPosts) =>
            prevPosts.filter((post) => post._id !== postId)
          );
        } catch (error) {
          console.error("Error deleting post:", error);
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Failed to delete the post.",
          });
        }
      }
    });
  };

  return (
    <div className="flex flex-col min-h-screen container mx-auto p-4">
      <h2 className="text-3xl mb-6 text-center mt-2 text-orange-500 font-bold">
        All Nanasa Posts
      </h2>
      {loading ? (
        <div className="flex justify-center items-center h-96">
          <Spinner size="xl" />
        </div>
      ) : posts.length > 0 ? (
        <div className="flex flex-col max-w-6xl gap-6 mx-auto">
          {posts.map((post) => (
            <Card
              key={post._id}
              className="flex bg-white shadow-md hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex w-full">
                <div className="flex w-1/3">
                  {post.photo && (
                    <img
                      src={post.photo}
                      alt={post.title}
                      className="w-96 h-auto object-cover rounded"
                    />
                  )}
                </div>
                <div className="flex flex-col p-4 w-2/3 ">
                  <h3 className="text-xl font-semibold text-gray-800">
                    {post.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-2">
                    {post.description}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    Posted on: {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                  <div className="flex justify-end gap-2">
                    {currentUser &&
                      post.user &&
                      currentUser._id === post.user._id && (
                        <button onClick={() => handleDeletePost(post._id)}>
                          <FaTrashAlt color="red" />
                        </button>
                      )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500">No posts found.</p>
      )}
    </div>
  );
}
