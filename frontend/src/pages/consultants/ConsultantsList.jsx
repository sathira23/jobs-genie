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
    <div className="flex flex-col min-h-screen container mx-auto p-4">
      <h2 className="text-3xl mb-6 text-center mt-2 text-orange-500 font-bold">
        All Consultants
      </h2>
      {loading ? (
        <div className="flex justify-center items-center h-96">
          <Spinner size="xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-4">
          {consultants.length > 0 ? (
            consultants.map((consultant) => (
              <Card
                key={consultant._id}
                className="bg-white shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div className="flex justify-center mb-2">
                  <img
                    src={
                      consultant.profilePicture ||
                      "https://via.placeholder.com/150"
                    }
                    alt="Consultant Profile"
                    className="w-auto h-40 rounded-lg object-contain"
                  />
                </div>
                <div>
                  <h5 className="text-xl font-semibold text-gray-800">
                    {consultant.name}
                  </h5>
                  <p className="text-sm text-gray-500">
                    {consultant.specialization}
                  </p>
                  <p className="text-sm text-gray-600">
                    Fee: ${consultant.fee}
                  </p>
                  <p className="text-sm text-gray-600">
                    {consultant.availability ? "Available" : "Not Available"}
                  </p>
                </div>
                <Button
                  onClick={() => handleConsultantClick(consultant._id)}
                  className="w-full bg-orange-500 text-white hover:bg-orange-600"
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
