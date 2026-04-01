import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { TextInput, Label, Spinner, Select, Textarea } from "flowbite-react";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function CreateCourse() {
  const [formData, setFormData] = useState({
    courseName: "",
    price: "",
    type: "",
    description: "",
    duration: "",
    timeRange: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle input change for all fields
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value.trim(),
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check required fields
    if (
      !formData.courseName ||
      !formData.price ||
      !formData.type ||
      !formData.description ||
      !formData.duration ||
      !formData.timeRange
    ) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all fields.",
      });
    }

    try {
      setLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}courses/create`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.status !== 201) {
        return Swal.fire({
          icon: "error",
          title: "Course Creation Failed",
          text:
            response.data.message || "Something went wrong. Please try again.",
        });
      }

      setLoading(false);

      Swal.fire({
        icon: "success",
        title: "Course Created!",
        text: "Your course has been successfully created.",
        confirmButtonText: "OK",
        confirmButtonColor: "#006400",
      }).then(() => {
        navigate("/dashboard/courses");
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
        Create Course
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left column */}
          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Course Name" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Course Name"
                name="courseName"
                value={formData.courseName}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>

            <div className="mb-4">
              <Label value="Price" className="text-black" />
              <TextInput
                type="number"
                placeholder="Enter Price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>
            <div className="mb-4">
              <Label value="Duration" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Duration (e.g., 4 weeks)"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>

            <div className="mb-4">
              <Label value="Time Range" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Time Range (e.g., 09:00 - 17:00)"
                name="timeRange"
                value={formData.timeRange}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>
          </div>

          {/* Right column */}
          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Type" className="text-black" />
              <Select
                name="type"
                onChange={handleChange}
                value={formData.type}
                required
                className="mt-1 w-full"
              >
                <option value="">Select</option>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </Select>
            </div>
            <div className="mb-4">
              <Label value="Description" className="text-black" />
              <Textarea
                rows={5}
                type="text"
                placeholder="Enter Course Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>

            <div className="">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 mt-9"
              >
                {loading ? <Spinner size="sm" /> : "Create Course"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
