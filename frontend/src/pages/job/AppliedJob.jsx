import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function AppliedJob() {
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppliedJobs = async () => {
      const token = localStorage.getItem("token");

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}users/appliedJobs`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setAppliedJobs(response.data.appliedJobs);
      } catch (error) {
        console.error("Error fetching applied jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppliedJobs();
  }, []);

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        My Applied Jobs
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      {loading && <div>Loading...</div>}

      <div className="space-y-6">
        <div>
          <table className="table-auto w-full text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b text-left">Job Title</th>
                <th className="py-2 px-4 border-b text-left">Job Type</th>
                <th className="py-2 px-4 border-b text-left">Category</th>
                <th className="py-2 px-4 border-b text-left">
                  Experience Years
                </th>
                <th className="py-2 px-4 border-b text-left">Salary Range</th>
              </tr>
            </thead>
            <tbody>
              {appliedJobs.length > 0 ? (
                appliedJobs.map((job) => (
                  <tr key={job._id}>
                    <td className="py-2 px-4 border-b">{job.title}</td>
                    <td className="py-2 px-4 border-b">{job.jobType}</td>
                    <td className="py-2 px-4 border-b">{job.category}</td>
                    <td className="py-2 px-4 border-b">
                      {job.experienceYears}
                    </td>
                    <td className="py-2 px-4 border-b">{job.salaryRange}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    No jobs applied yet.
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
