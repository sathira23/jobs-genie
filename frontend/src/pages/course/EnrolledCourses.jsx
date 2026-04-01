import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function EnrolledCourses() {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch enrolled courses on component mount
  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  const fetchEnrolledCourses = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}users/enrolledCourses`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setEnrolledCourses(response.data.enrolledCourses);
    } catch (error) {
      console.error("Error fetching enrolled courses:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handler to unenroll from a course
  const handleUnenroll = async (courseId) => {
    const token = localStorage.getItem("token");

    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}courses/enroll/${courseId}`,
        {}, // No body needed, API toggles enrollment
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 200) {
        Swal.fire({
          title: "Success",
          text: response.data.message,
          icon: "success",
          confirmButtonText: "OK",
        });
        // Remove the unenrolled course from the list
        setEnrolledCourses((prevCourses) =>
          prevCourses.filter((course) => course._id !== courseId)
        );
      }
    } catch (error) {
      console.error("Error unenrolling course:", error);
      Swal.fire({
        title: "Error",
        text: "Error unenrolling course. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        My Enrolled Courses
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      {loading && <div>Loading...</div>}

      <div className="space-y-6">
        <div>
          <table className="table-auto w-full text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b">Course Name</th>
                <th className="py-2 px-4 border-b">Type</th>
                <th className="py-2 px-4 border-b">Duration</th>
                <th className="py-2 px-4 border-b">Price</th>
                <th className="py-2 px-4 border-b">Time Range</th>
                <th className="py-2 px-4 border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {enrolledCourses.length > 0 ? (
                enrolledCourses.map((course) => (
                  <tr key={course._id}>
                    <td className="py-2 px-4 border-b">{course.courseName}</td>
                    <td className="py-2 px-4 border-b">{course.type}</td>
                    <td className="py-2 px-4 border-b">{course.duration}</td>
                    <td className="py-2 px-4 border-b">{course.price}</td>
                    <td className="py-2 px-4 border-b">{course.timeRange}</td>
                    <td className="py-2 px-4 border-b">
                      <button
                        onClick={() => handleUnenroll(course._id)}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded"
                      >
                        Unenroll
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No courses enrolled yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
