import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/dashboard/DashboardLayout"; // Ensure this import is correct for your layout

export default function AllInstitutions() {
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch institutions data from backend
  useEffect(() => {
    const fetchInstitutions = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}institution`, // Adjust the URL based on your API endpoint
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setInstitutions(response.data.institutions); // Save the response to the state
      } catch (error) {
        console.error("Error fetching institutions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstitutions();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-16 h-16 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        All Institutions
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      {institutions.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b text-left">
                  Institution Name
                </th>
                <th className="py-2 px-4 border-b text-left">Location</th>
                <th className="py-2 px-4 border-b text-left">Phone</th>
                <th className="py-2 px-4 border-b text-left">Email</th>
                <th className="py-2 px-4 border-b text-left">Courses Count</th>
              </tr>
            </thead>
            <tbody>
              {institutions.map((institution) => (
                <tr key={institution._id}>
                  <td className="py-2 px-4 border-b">
                    {institution.institutionName}
                  </td>
                  <td className="py-2 px-4 border-b">{institution.location}</td>
                  <td className="py-2 px-4 border-b">{institution.mobile}</td>
                  <td className="py-2 px-4 border-b">{institution.email}</td>
                  <td className="py-2 px-4 border-b">
                    {institution.courses.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-4">
          <p>No institutions found.</p>
        </div>
      )}
    </DashboardLayout>
  );
}
