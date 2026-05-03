import { useState, useEffect } from "react";
import { Card, Button, Spinner } from "flowbite-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function ConsultantsList() {
  const [consultants, setConsultants] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchConsultants = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}consultants`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        // Assume response.data.consultants returns the array of consultants
        setConsultants(response.data.consultants);
      } catch (error) {
        console.error("Error fetching consultants:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchConsultants();
  }, []);

  const handleConsultantClick = (consultantId) => {
    // Navigate to consultant details page
    navigate(`/consultants/${consultantId}`);
  };

  return (
    <div className="flex flex-col min-h-screen container mx-auto px-4 py-8">
      <h2 className="mb-8 text-center text-3xl font-extrabold tracking-wide text-orange-500 md:text-4xl">
        All Consultants
      </h2>
      {loading ? (
        <div className="flex justify-center items-center h-96">
          <Spinner size="xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 p-2 md:grid-cols-2 lg:grid-cols-3">
          {consultants.length > 0 ? (
            consultants.map((consultant) => (
              <Card
                key={consultant._id}
                className="border border-gray-200 bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-600 dark:bg-slate-800"
              >
                <div className="mb-6 flex justify-center">
                  <div className="rounded-full bg-gradient-to-br from-orange-400 via-red-500 to-amber-300 p-[3px] shadow-xl shadow-orange-900/20">
                    <img
                      src={
                        consultant.profilePicture ||
                        "https://via.placeholder.com/150"
                      }
                      alt="Consultant Profile"
                      className="h-40 w-40 rounded-full border-4 border-white object-cover dark:border-slate-900"
                    />
                  </div>
                </div>
                <div className="space-y-1 text-center">
                  <h5 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {consultant.name}
                  </h5>
                  <p className="text-base font-medium text-gray-600 dark:text-slate-200">
                    {consultant.specialization || "Specialization pending"}
                  </p>
                  <p className="text-base text-gray-600 dark:text-slate-300">
                    Fee: ${consultant.fee || 0}
                  </p>
                  <p className="text-base text-gray-600 dark:text-slate-300">
                    {consultant.availability ? "Available" : "Not Available"}
                  </p>
                </div>
                <Button
                  onClick={() => handleConsultantClick(consultant._id)}
                  className="mt-4 w-full bg-orange-500 text-base font-semibold text-white hover:bg-orange-600"
                >
                  View Details
                </Button>
              </Card>
            ))
          ) : (
            <p className="text-center col-span-4">
              No consultants found matching the criteria.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
