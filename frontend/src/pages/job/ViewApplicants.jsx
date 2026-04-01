import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function ViewApplicants() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [appliedUsers, setAppliedUsers] = useState([]);
  const [acceptedUsers, setAcceptedUsers] = useState([]);
  const [rejectedUsers, setRejectedUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch jobs posted by the logged-in user
  useEffect(() => {
    const fetchJobs = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}jobs/user`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setJobs(response.data);
        if (response.data.length > 0) {
          setSelectedJob(response.data[0]._id);
          fetchJobApplicants(response.data[0]._id);
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    };

    fetchJobs();
  }, []);

  // Fetch applicants for a selected job
  const fetchJobApplicants = async (jobId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}jobs/${jobId}/applicants`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const { appliedUsers, acceptedUsers, rejectedUsers } = response.data;
      setAppliedUsers(appliedUsers);
      setAcceptedUsers(acceptedUsers);
      setRejectedUsers(rejectedUsers);
    } catch (error) {
      console.error("Error fetching job applicants:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle job selection change
  const handleJobChange = (e) => {
    const selectedJobId = e.target.value;
    setSelectedJob(selectedJobId);
    fetchJobApplicants(selectedJobId);
  };

  // Handler for accepting a user for a job
  const handleAccept = async (userId) => {
    const token = localStorage.getItem("token");
    try {
      await axios.put(
        `${
          import.meta.env.VITE_API_BASE_URL
        }jobs/${selectedJob}/accept/${userId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      Swal.fire("Success", "User accepted!", "success");
      fetchJobApplicants(selectedJob);
    } catch (error) {
      console.error("Error accepting user:", error);
      Swal.fire("Error", "Failed to accept the user", "error");
    }
  };

  // Handler for rejecting a user for a job
  const handleReject = async (userId) => {
    const token = localStorage.getItem("token");
    try {
      await axios.put(
        `${
          import.meta.env.VITE_API_BASE_URL
        }jobs/${selectedJob}/reject/${userId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      Swal.fire("Success", "User rejected!", "success");
      fetchJobApplicants(selectedJob); // Refresh applicants list
    } catch (error) {
      console.error("Error rejecting user:", error);
      Swal.fire("Error", "Failed to reject the user", "error");
    }
  };

  // Download resume function: creates a temporary anchor and triggers download.
  const handleViewResume = (resumeUrl) => {
    if (!resumeUrl) return;
    // Replace backslashes with forward slashes in case the file path uses Windows format.
    const fixedResumeUrl = resumeUrl.replace(/\\/g, "/");
    // If the URL doesn't already start with "http", prepend the API base URL.
    const fullUrl = fixedResumeUrl.startsWith("http")
      ? fixedResumeUrl
      : `http://localhost:5000/${fixedResumeUrl}`;
    window.open(fullUrl, "_blank");
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        View Applicants
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      {loading && <div>Loading...</div>}

      <div className="mb-6">
        {/* Job Dropdown to select a job */}
        <label className="block text-sm font-medium text-gray-700">
          Select Job
        </label>
        <select
          value={selectedJob}
          onChange={handleJobChange}
          className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {jobs.map((job) => (
            <option key={job._id} value={job._id}>
              {job.title} - {job.category}
            </option>
          ))}
        </select>
      </div>

      {/* Tables for Applied, Accepted, and Rejected Users */}
      <div className="space-y-6">
        {/* Applied Users */}
        <div>
          <h3 className="text-xl font-semibold mb-3">
            Applied Users ({appliedUsers.length})
          </h3>
          <table className="table-auto w-full text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b text-left">Full Name</th>
                <th className="py-2 px-4 border-b text-left">Email</th>
                <th className="py-2 px-4 border-b text-left">Gender</th>
                <th className="py-2 px-4 border-b text-left">Age</th>
                <th className="py-2 px-4 border-b text-left">Resume</th>
                <th className="py-2 px-4 border-b text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {appliedUsers.length > 0 ? (
                appliedUsers.map((user) => (
                  <tr key={user._id}>
                    <td className="py-2 px-4 border-b">{user.fullName}</td>
                    <td className="py-2 px-4 border-b">{user.email}</td>
                    <td className="py-2 px-4 border-b">{user.gender}</td>
                    <td className="py-2 px-4 border-b">{user.age}</td>
                    <td className="py-2 px-4 border-b">
                      {user.resume ? (
                        <button
                          onClick={() =>
                            handleViewResume(user.resume, user.fullName)
                          }
                          className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                        >
                          Download Resume
                        </button>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="py-2 px-4 border-b">
                      <button
                        onClick={() => handleAccept(user._id)}
                        className="text-green-500 hover:text-green-700 mr-4"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(user._id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No users applied yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Accepted Users */}
        <div>
          <h3 className="text-xl font-semibold mb-3">
            Accepted Users ({acceptedUsers.length})
          </h3>
          <table className="table-auto w-full text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b text-left">Full Name</th>
                <th className="py-2 px-4 border-b text-left">Email</th>
                <th className="py-2 px-4 border-b text-left">Gender</th>
                <th className="py-2 px-4 border-b text-left">Age</th>
                <th className="py-2 px-4 border-b text-left">Resume</th>
              </tr>
            </thead>
            <tbody>
              {acceptedUsers.length > 0 ? (
                acceptedUsers.map((user) => (
                  <tr key={user._id}>
                    <td className="py-2 px-4 border-b">{user.fullName}</td>
                    <td className="py-2 px-4 border-b">{user.email}</td>
                    <td className="py-2 px-4 border-b">{user.gender}</td>
                    <td className="py-2 px-4 border-b">{user.age}</td>
                    <td className="py-2 px-4 border-b">
                      {user.resume ? (
                        <button
                          onClick={() =>
                            handleViewResume(user.resume, user.fullName)
                          }
                          className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                        >
                          Download Resume
                        </button>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    No accepted users.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Rejected Users */}
        <div>
          <h3 className="text-xl font-semibold mb-3">
            Rejected Users ({rejectedUsers.length})
          </h3>
          <table className="table-auto w-full text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b text-left">Full Name</th>
                <th className="py-2 px-4 border-b text-left">Email</th>
                <th className="py-2 px-4 border-b text-left">Gender</th>
                <th className="py-2 px-4 border-b text-left">Age</th>
                <th className="py-2 px-4 border-b text-left">Resume</th>
              </tr>
            </thead>
            <tbody>
              {rejectedUsers.length > 0 ? (
                rejectedUsers.map((user) => (
                  <tr key={user._id}>
                    <td className="py-2 px-4 border-b">{user.fullName}</td>
                    <td className="py-2 px-4 border-b">{user.email}</td>
                    <td className="py-2 px-4 border-b">{user.gender}</td>
                    <td className="py-2 px-4 border-b">{user.age}</td>
                    <td className="py-2 px-4 border-b">
                      {user.resume ? (
                        <button
                          onClick={() =>
                            handleViewResume(user.resume, user.fullName)
                          }
                          className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                        >
                          Download Resume
                        </button>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    No rejected users.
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
