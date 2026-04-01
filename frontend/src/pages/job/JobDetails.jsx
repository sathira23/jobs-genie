import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { Button, Card } from "flowbite-react";

export default function JobDetails() {
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userStatus, setUserStatus] = useState("");
  const [error, setError] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  // Get user details from localStorage
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user ? user._id : null;

  // Fetch job details by ID
  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}jobs/${id}`
        );
        setJob(response.data);
        checkUserApplicationStatus(response.data);
      } catch (err) {
        setError("Error fetching job details");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  // Check if the user has applied, been accepted, or rejected
  const checkUserApplicationStatus = (job) => {
    if (job.appliedUsers.some((user) => user._id === userId)) {
      setUserStatus("You have already applied for this job.");
    } else if (job.acceptedUsers.some((user) => user._id === userId)) {
      setUserStatus("Your application has been accepted!");
    } else if (job.rejectedUsers.some((user) => user._id === userId)) {
      setUserStatus("Your application has been rejected.");
    } else {
      setUserStatus(""); // User can apply for the job if they haven't applied yet
    }
  };

  // Handle Apply for Job
  const handleApplyForJob = async () => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}jobs/apply/${id}`,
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
      setUserStatus("You have already applied for this job.");
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: err.response.data.message || "Error applying for job",
        icon: "error",
        confirmButtonText: "Try Again",
      });
    }
  };

  // Loading state or error handling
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
        <p className="text-red-500 text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <Card className="max-w-3xl mx-auto bg-white shadow-lg rounded-lg p-8">
        <div className="flex items-center mb-6">
          <img
            src={job.companyId.logo || "https://via.placeholder.com/150"}
            alt="Company Logo"
            className="w-20 h-20 mr-6"
          />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {job.title} | {job.category}
            </h2>
            <p className="text-lg text-gray-600">{job.companyId.companyName}</p>
            <p className="text-lg text-gray-600">{job.companyId.phone}</p>
            <p className="text-sm text-gray-500">{job.companyId.location}</p>
          </div>
        </div>

        <div className="mb-2">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Salary Range
          </h3>
          <p className="text-gray-700">{job.salaryRange}</p>
        </div>

        <div className="mb-2">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Job Type</h3>
          <p className="text-gray-700">{job.jobType}</p>
        </div>

        <div className="mb-2">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Job Description
          </h3>
          <p className="text-gray-700">{job.description}</p>
        </div>

        <div className="mb-2">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Job Requirements
          </h3>
          <p className="text-gray-700">{job.requirements}</p>
        </div>

        {/* User application status */}

        <div className="flex justify-between items-center">
          {userStatus ? (
            <p className="text-lg text-red-500">{userStatus}</p>
          ) : (
            <Button
              onClick={handleApplyForJob}
              className="bg-blue-500 text-white hover:bg-blue-600"
            >
              Apply for Job
            </Button>
          )}
        </div>

        <button
          onClick={() => navigate("/jobs")}
          className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 "
        >
          Back to Jobs
        </button>
      </Card>
    </div>
  );
}
