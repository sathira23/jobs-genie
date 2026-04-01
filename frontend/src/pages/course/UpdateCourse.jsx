import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { TextInput, Label, Select, Spinner, Textarea } from "flowbite-react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function UpdateCourse() {
  const [formData, setFormData] = useState({
    courseName: "",
    price: "",
    type: "",
    description: "",
    duration: "",
    timeRange: "",
    logo: "",
  });
  const [loading, setLoading] = useState(false);
  const { courseId } = useParams();
  const navigate = useNavigate();

  // Fetch the current course details
  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}courses/${courseId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setFormData(response.data.course);
      } catch (error) {
        console.error("Error fetching course details:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch course details. Please try again.",
        });
      }
    };
    fetchCourseDetails();
  }, [courseId]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value.trim(),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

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
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}courses/update/${courseId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.status !== 200) {
        return Swal.fire({
          icon: "error",
          title: "Course Update Failed",
          text:
            response.data.message || "Something went wrong. Please try again.",
        });
      }

      setLoading(false);

      Swal.fire({
        icon: "success",
        title: "Course Updated!",
        text: "Your course has been successfully updated.",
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
        text: error.response
          ? error.response.data.message
          : "Server error. Please try again.",
      });
    }
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        Update Course Details
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      <form className="w-full" onSubmit={handleSubmit}>
        <div className="flex w-full gap-6">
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
                className="mt-1"
              />
            </div>
            <div className="mb-4">
              <Label value="Price" className="text-black" />
              <TextInput
                type="number"
                placeholder="Enter Course Price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>
            <div className="mb-4">
              <Label value="Time Range" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Course Time Range"
                name="timeRange"
                value={formData.timeRange}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>
            <div className="mb-4">
              <Label value="Duration" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Course Duration"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>
          </div>

          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Course Type" className="text-black" />
              <Select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </Select>
            </div>

            <div className="mb-4">
              <Label value="Course Description" className="text-black" />
              <Textarea
                rows={5}
                type="text"
                placeholder="Describe the course"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 mt-10"
              >
                {loading ? <Spinner size="sm" /> : "Update Course"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
