import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function AllJobsAdmin() {
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();

  // Fetch jobs posted by the logged-in user
  useEffect(() => {
    const fetchJobs = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}jobs`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Set the jobs data correctly
        setJobs(response.data.jobs); // Correctly set the jobs array from the response
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    };

    fetchJobs();
  }, []);

  // Handle delete confirmation and job deletion
  const handleDelete = (jobId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this job posting!",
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
            `${import.meta.env.VITE_API_BASE_URL}jobs/delete/${jobId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          Swal.fire("Deleted!", "The job posting has been deleted.", "success");
          setJobs(jobs.filter((job) => job._id !== jobId));
        } catch (error) {
          console.error("Error deleting job:", error);
          Swal.fire("Error!", "Failed to delete the job.", "error");
        }
      }
    });
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        All Jobs
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />
      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-100">
            <th className="py-2 px-4 border-b text-left">Job Title</th>
            <th className="py-2 px-4 border-b text-left">Category</th>
            <th className="py-2 px-4 border-b text-left">Type</th>
            <th className="py-2 px-4 border-b text-left">Years</th>
            <th className="py-2 px-4 border-b text-left">Salary Range</th>
            <th className="py-2 px-4 border-b text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <tr key={job._id}>
                <td className="py-2 px-4 border-b">{job.title}</td>
                <td className="py-2 px-4 border-b">{job.category}</td>
                <td className="py-2 px-4 border-b">{job.jobType}</td>
                <td className="py-2 px-4 border-b">{job.experienceYears}</td>
                <td className="py-2 px-4 border-b">{job.salaryRange}</td>
                <td className="py-2 px-4 border-b">
                  <button
                    onClick={() => navigate(`/dashboard/job/update/${job._id}`)}
                    className="text-blue-500 hover:text-blue-700 mr-4"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(job._id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="py-4 text-center text-gray-500">
                No jobs found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </DashboardLayout>
  );
}
