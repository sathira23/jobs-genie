/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import axios from "axios";
import { Card, Button, TextInput, Spinner, Select } from "flowbite-react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function AllCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState([
    "Engineering",
    "Marketing",
    "Design",
    "Science",
    "Technology",
  ]);
  const navigate = useNavigate();

  // Fetch courses when the component is mounted or page changes
  useEffect(() => {
    fetchCourses();
  }, [page]);

  const fetchCourses = async () => {
    setLoading(true);

    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}courses`,
        {
          params: {
            title,
            category,
            duration,
            priceRange,
            page,
            limit: 10,
          },
        }
      );

      setCourses(response.data.courses);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch courses, please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCourses();
  };

  const handlePagination = (newPage) => {
    setPage(newPage);
  };

  const handleCourseClick = (courseId) => {
    navigate(`/course/${courseId}`);
  };

  return (
    <div className="flex flex-col min-h-screen container mx-auto p-4">
      <h2 className="text-3xl mb-6 text-center mt-2 text-orange-500 font-bold">
        Search Courses
      </h2>

      {/* Search Form */}
      <form
        className="flex flex-col md:flex-row gap-4 mb-6"
        onSubmit={handleSearch}
      >
        <TextInput
          type="text"
          placeholder="Search by Course Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full md:w-1/3"
        />

        <Select
          label={category || "Select Category"}
          className="w-full md:w-1/3"
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((cat, idx) => (
            <option key={idx} value={cat}>
              {cat}
            </option>
          ))}
        </Select>

        <TextInput
          type="text"
          placeholder="Search by Duration"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          className="w-full md:w-1/3"
        />

        <TextInput
          type="number"
          placeholder="Min Price Range"
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value)}
          className="w-full md:w-1/3"
        />

        <button
          type="submit"
          className="w-full md:w-1/4 bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 "
        >
          {loading ? <Spinner size="sm" /> : "Search"}
        </button>
      </form>

      {/* Course List Cards */}
      {loading ? (
        <div className="flex justify-center">
          <Spinner size="xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {courses.length > 0 ? (
            courses.map((course) => (
              <Card
                key={course._id}
                className="bg-white shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                onClick={() => handleCourseClick(course._id)}
              >
                <div className="flex items-center gap-6">
                  <div className="flex justify-center mb-4">
                    <img
                      src={
                        course.institutionId.logo ||
                        "https://via.placeholder.com/150"
                      }
                      alt="Course Logo"
                      className="w-32 h-32 rounded-lg object-contain"
                    />
                  </div>
                  <div>
                    <h5 className="text-xl font-semibold text-gray-800">
                      {course.courseName}
                    </h5>

                    <p className="text-lg text-gray-500">
                      {course.institutionId.institutionName} |{" "}
                      {course.institutionId.location}
                    </p>
                    <p className="text-sm text-gray-600">
                      Duration: {course.duration}
                    </p>
                  </div>{" "}
                </div>
              </Card>
            ))
          ) : (
            <p className="text-center col-span-3">
              No courses found matching the criteria.
            </p>
          )}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex justify-center mt-6">
        <button
          onClick={() => handlePagination(page - 1)}
          disabled={page === 1}
          className="px-4 py-2 bg-orange-500 text-white rounded-l-md"
        >
          Previous
        </button>
        <span className="px-4 py-2">
          {page} of {totalPages}
        </span>
        <button
          onClick={() => handlePagination(page + 1)}
          disabled={page === totalPages}
          className="px-4 py-2 bg-orange-500 text-white rounded-r-md"
        >
          Next
        </button>
      </div>
    </div>
  );
}
