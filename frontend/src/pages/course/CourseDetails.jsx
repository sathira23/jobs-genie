import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { Button, Avatar, Card } from "flowbite-react";

export default function CourseDetails() {
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEnrolled, setIsEnrolled] = useState(false);
  const { id } = useParams(); // Course ID from URL
  const navigate = useNavigate();

  // Get user details from localStorage
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user ? user._id : null;

  // Fetch course details by ID
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}courses/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setCourse(response.data.course);
        // Check if the user is already enrolled
        if (response.data.course.enrolledUsers.includes(userId)) {
          setIsEnrolled(true);
        } else {
          setIsEnrolled(false);
        }
      } catch (err) {
        console.error("Error fetching course details:", err);
        setError("Error fetching course details");
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id, userId]);

  // Handle Enroll for Course action
  const handleEnrollForCourse = async () => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}courses/enroll/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      Swal.fire({
        title: "Success",
        text: response.data.message,
        icon: "success",
        confirmButtonText: "OK",
      });
      setIsEnrolled(true); // Update state after successful enrollment
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: err.response?.data?.message || "Error enrolling for course",
        icon: "error",
        confirmButtonText: "Try Again",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-16 h-16 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <Card className="max-w-3xl mx-auto bg-white shadow-lg rounded-lg p-8">
        <div className="flex items-center mb-6">
          <Avatar
            img={course.institutionId.logo || "https://via.placeholder.com/150"}
            alt="Institution Logo"
            className="w-16 h-16 mr-6"
          />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {course.courseName}
            </h2>

            <p className="text-lg text-gray-500">
              Institution: {course.institutionId.institutionName} |{" "}
              {course.institutionId.location}
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Course Description
          </h3>
          <p className="text-gray-700 text-lg">{course.description}</p>
        </div>
        <div className="mb-6">
          <p className="text-lg text-gray-600">Duration: {course.duration}</p>
          <p className="text-lg text-gray-600">Time: {course.timeRange}</p>
          <p className="text-lg text-gray-500">Type: {course.type}</p>
          <p className="text-lg text-gray-500">Price: ${course.price}</p>
        </div>
        <div className="flex justify-between items-center">
          {!isEnrolled ? (
            <Button
              onClick={handleEnrollForCourse}
              className="bg-blue-500 text-white hover:bg-blue-600"
            >
              Enroll for Course
            </Button>
          ) : (
            <p className="text-lg text-red-500">
              You are already enrolled in this course.
            </p>
          )}
        </div>
        <button
          onClick={() => navigate("/courses")}
          className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 "
        >
          Back to Courses
        </button>
      </Card>
    </div>
  );
}
