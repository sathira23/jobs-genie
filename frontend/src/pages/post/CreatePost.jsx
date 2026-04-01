import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { TextInput, Label, Spinner, Textarea } from "flowbite-react";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function CreatePost() {
  // State for text fields: title and description
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  // Separate state to store the photo file if uploaded
  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle text input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value, // no trim here so that spaces are preserved if needed
    });
  };

  // Handle photo file selection
  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setPhotoFile(e.target.files[0]);
    }
  };

  // Handle form submission: sending a FormData object that includes the text fields and photo file (if any)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.title || !formData.description) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all required fields.",
      });
    }

    setLoading(true);
    try {
      // Create a FormData object and append the text fields.
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);

      // Append the photo file if one was selected.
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
        return Swal.fire({
          icon: "error",
          title: "Post Creation Failed",
          text:
            response.data.message || "Something went wrong. Please try again.",
        });
      }

      setLoading(false);

      Swal.fire({
        icon: "success",
        title: "Post Created!",
        text: "Your post has been successfully created.",
        confirmButtonText: "OK",
        confirmButtonColor: "#006400",
      }).then(() => {
        navigate("/posts"); 
      });
    } catch (error) {
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.response?.data?.message || "Server error. Please try again.",
      });
    }
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        Create Nanasa Post
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left column: Text inputs */}
          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Title" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>
            <div className="mb-4">
              <Label value="Post Photo" className="text-black" />
              <input
                type="file"
                name="photo"
                accept="image/*"
                onChange={handlePhotoChange}
                className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300"
              >
                {loading ? <Spinner size="sm" /> : "Create Post"}
              </button>
            </div>
          </div>
          {/* Right column: File input */}
          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Description" className="text-black" />
              <Textarea
                rows={9}
                placeholder="Enter Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
