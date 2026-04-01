/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import axios from "axios";
import { Card, Button, TextInput, Spinner, Select } from "flowbite-react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function AllJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");
  const [salaryRange, setSalaryRange] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState([
    "Engineering",
    "Marketing",
    "Sales",
    "Design",
    "HR",
  ]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, [page]);

  const fetchJobs = async () => {
    setLoading(true);

    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}jobs`,
        {
          params: {
            title,
            category,
            location,
            jobType,
            salaryRange,
            page,
            limit: 10,
          },
        }
      );

      setJobs(response.data.jobs);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch jobs, please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1); // Reset to first page when searching
    fetchJobs();
  };

  const handlePagination = (newPage) => {
    setPage(newPage);
  };

  const handleJobClick = (jobId) => {
    navigate(`/job/${jobId}`);
  };

  return (
    <div className="flex flex-col min-h-screen container mx-auto p-4">
      <h2 className="text-3xl mb-6 text-center mt-2 text-orange-500 font-bold">
        Search Jobs
      </h2>

      {/* Search Form */}
      <form
        className="flex flex-col md:flex-row gap-4 mb-6"
        onSubmit={handleSearch}
      >
        <TextInput
          type="text"
          placeholder="Search by Job Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full md:w-1/3"
        />

        <Select
          label={category || "Select Category"}
          className="w-full md:w-1/3"
          onChange={(value) => setCategory(value)}
        >
          {categories.map((cat, idx) => (
            <option key={idx} value={cat}>
              {cat}
            </option>
          ))}
        </Select>

        <TextInput
          type="text"
          placeholder="Search by Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full md:w-1/3"
        />

        <Select
          label={jobType || "Select Job Type"}
          className="w-full md:w-1/3"
          onChange={(e) => setJobType(e.target.value)}
        >
          <option value="Full-Time">Full-Time</option>
          <option value="Part-Time">Part-Time</option>
          <option value="Contract">Contract</option>
          <option value="Internship">Internship</option>
          <option value="Freelance">Freelance</option>
        </Select>

        <TextInput
          type="number"
          placeholder="Min Salary Range"
          value={salaryRange}
          onChange={(e) => setSalaryRange(e.target.value)}
          className="w-full md:w-1/3"
        />

        <button
          type="submit"
          className="w-full md:w-1/4 bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 "
        >
          {loading ? <Spinner size="sm" /> : "Search"}
        </button>
      </form>

      {/* Job List Cards */}
      {loading ? (
        <div className="flex justify-center">
          <Spinner size="xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <Card
                key={job._id}
                className="bg-white shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div className="flex justify-center mb-2">
                  <img
                    src={
                      job.companyId.logo || "https://via.placeholder.com/150"
                    }
                    alt="Company Logo"
                    className="w-auto h-40 rounded-lg object-contain"
                  />
                </div>
                <div>
                  <h5 className="text-xl font-semibold text-gray-800">
                    {job.title}
                  </h5>
                  <p className="text-sm text-gray-500">
                    {job.companyId.companyName}
                  </p>
                  <p className="text-sm text-gray-500">{job.location}</p>
                  <p className="text-sm text-gray-600 ">{job.category}</p>
                  <p className="text-sm text-gray-600 ">
                    {job.experienceYears} Years Experience
                  </p>
                  <p className="text-sm text-gray-600 ">
                    Salary: {job.salaryRange}
                  </p>
                </div>
                <Button
                  onClick={() => handleJobClick(job._id)}
                  className="w-full bg-orange-500 text-white hover:bg-orange-600"
                >
                  View Details
                </Button>
              </Card>
            ))
          ) : (
            <p className="text-center col-span-3">
              No jobs found matching the criteria.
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
