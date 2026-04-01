import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function ViewStudents() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrolledUsers, setEnrolledUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch courses for the logged-in user
  useEffect(() => {
    const fetchCourses = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}courses`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setCourses(response.data.courses);
        if (response.data.courses.length > 0) {
          setSelectedCourse(response.data.courses[0]._id);
          fetchEnrolledUsers(response.data.courses[0]._id);
        }
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    };

    fetchCourses();
  }, []);

  // Fetch enrolled users for the selected course
  const fetchEnrolledUsers = async (courseId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}courses/${courseId}/enrolledUsers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEnrolledUsers(response.data.enrolledUsers);
    } catch (error) {
      console.error("Error fetching enrolled users:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle course selection change
  const handleCourseChange = (e) => {
    const selectedCourseId = e.target.value;
    setSelectedCourse(selectedCourseId);
    fetchEnrolledUsers(selectedCourseId);
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        View Enrolled Students
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      {loading && <div>Loading...</div>}

      <div className="mb-6">
        {/* Course Dropdown to select a course */}
        <label className="block text-sm font-medium text-gray-700">
          Select Course
        </label>
        <select
          value={selectedCourse}
          onChange={handleCourseChange}
          className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {courses.map((course) => (
            <option key={course._id} value={course._id}>
              {course.courseName} - {course.institutionId.institutionName}{" "}
              {/* Display Course Name and Institution Name */}
            </option>
          ))}
        </select>
      </div>

      {/* Table for Enrolled Users */}
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold mb-3">Enrolled Users</h3>
          <table className="table-auto w-full text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b text-left">Full Name</th>
                <th className="py-2 px-4 border-b text-left">Email</th>
                <th className="py-2 px-4 border-b text-left">Gender</th>
                <th className="py-2 px-4 border-b text-left">Age</th>
              </tr>
            </thead>
            <tbody>
              {enrolledUsers.length > 0 ? (
                enrolledUsers.map((user) => (
                  <tr key={user._id}>
                    <td className="py-2 px-4 border-b">{user.fullName}</td>
                    <td className="py-2 px-4 border-b">{user.email}</td>
                    <td className="py-2 px-4 border-b">{user.gender}</td>
                    <td className="py-2 px-4 border-b">{user.age}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-4">
                    No users enrolled in this course.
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
