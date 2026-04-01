import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function MyCourses() {
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  // Fetch courses by institution
  useEffect(() => {
    const fetchCourses = async () => {
      const token = localStorage.getItem("token");

      try {
        // Get the institutionId for the logged-in user
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}institution/institution`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const institutionId = response.data.institution._id;

        // Now fetch the courses for that institution
        const coursesResponse = await axios.get(
          `${
            import.meta.env.VITE_API_BASE_URL
          }courses/${institutionId}/courses`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setCourses(coursesResponse.data.courses);
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    };

    fetchCourses();
  }, []);

  // Handle delete confirmation and course deletion
  const handleDelete = (courseId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this course!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem("token");
          await axios.delete(
            `${import.meta.env.VITE_API_BASE_URL}courses/delete/${courseId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          Swal.fire("Deleted!", "The course has been deleted.", "success");
          setCourses(courses.filter((course) => course._id !== courseId));
        } catch (error) {
          console.error("Error deleting course:", error);
          Swal.fire("Error!", "Failed to delete the course.", "error");
        }
      }
    });
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        My Courses
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />
      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-100">
            <th className="py-2 px-4 border-b text-left">Course Name</th>
            <th className="py-2 px-4 border-b text-left">Type</th>
            <th className="py-2 px-4 border-b text-left">Duration</th>
            <th className="py-2 px-4 border-b text-left">Price</th>
            <th className="py-2 px-4 border-b text-left">Category</th>
            <th className="py-2 px-4 border-b text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.length > 0 ? (
            courses.map((course) => (
              <tr key={course._id}>
                <td className="py-2 px-4 border-b">{course.courseName}</td>
                <td className="py-2 px-4 border-b">{course.type}</td>
                <td className="py-2 px-4 border-b">{course.duration}</td>
                <td className="py-2 px-4 border-b">{course.price}</td>
                <td className="py-2 px-4 border-b">{course.type}</td>
                <td className="py-2 px-4 border-b">
                  <button
                    onClick={() =>
                      navigate(`/dashboard/course/update/${course._id}`)
                    }
                    className="text-blue-500 hover:text-blue-700 mr-4"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(course._id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="py-4 text-center text-gray-500">
                No courses found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </DashboardLayout>
  );
}
