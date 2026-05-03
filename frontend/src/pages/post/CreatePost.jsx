import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Spinner } from "flowbite-react";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function CreatePost() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setPhotoFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all required fields.",
      });
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);

      if (photoFile) {
        data.append("photo", photoFile);
      }

      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}posts`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status !== 201) {
        throw new Error("Failed to create post");
      }

      Swal.fire({
        icon: "success",
        title: "Post Created!",
        text: "Your post has been successfully created.",
      }).then(() => {
        navigate("/posts");
      });

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.response?.data?.message || "Server error. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="card max-w-4xl mx-auto">

        <h2 className="text-2xl font-bold mb-6 text-center bg-gradient-to-r from-indigo-400 to-pink-500 text-transparent bg-clip-text">
          Create Nanasa Post
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-6">

            {/* LEFT SIDE */}
            <div>
              <label className="block mb-2 text-gray-300">Title</label>
              <input
                type="text"
                name="title"
                placeholder="Enter Title"
                value={formData.title}
                onChange={handleChange}
                className="input-modern w-full"
                required
              />

              <label className="block mt-4 mb-2 text-gray-300">Post Photo</label>
              <input
                type="file"
                name="photo"
                accept="image/*"
                onChange={handlePhotoChange}
                className="input-modern w-full"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 btn-primary"
              >
                {loading ? <Spinner size="sm" /> : "Create Post"}
              </button>
            </div>

            {/* RIGHT SIDE */}
            <div>
              <label className="block mb-2 text-gray-300">Description</label>
              <textarea
                rows={9}
                name="description"
                placeholder="Enter Description"
                value={formData.description}
                onChange={handleChange}
                className="input-modern w-full"
                required
              />
            </div>

          </div>
        </form>

      </div>
    </DashboardLayout>
  );
}