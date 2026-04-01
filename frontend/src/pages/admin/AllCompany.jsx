import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function AllCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all companies data
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}company`, 
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setCompanies(response.data.companies); 
      } catch (error) {
        console.error("Error fetching companies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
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
        All Companies
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      {companies.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b text-left">Company Name</th>
                <th className="py-2 px-4 border-b text-left">Email</th>
                <th className="py-2 px-4 border-b text-left">Location</th>
                <th className="py-2 px-4 border-b text-left">Phone</th>
                <th className="py-2 px-4 border-b text-left">Logo</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company._id}>
                  <td className="py-2 px-4 border-b">{company.companyName}</td>
                  <td className="py-2 px-4 border-b">{company.userId.email}</td>
                  <td className="py-2 px-4 border-b">{company.location}</td>
                  <td className="py-2 px-4 border-b">{company.phone}</td>
                  <td className="py-2 px-4 border-b">
                    <img
                      src={company.logo || "https://via.placeholder.com/150"}
                      alt="Company Logo"
                      className="w-10 h-10 rounded-full"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-4">
          <p>No companies found.</p>
        </div>
      )}
    </DashboardLayout>
  );
}
