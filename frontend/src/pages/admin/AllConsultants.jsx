import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function AllConsultants() {
  const [consultants, setConsultants] = useState([]);
  const navigate = useNavigate();

  // Fetch consultants when the component mounts
  useEffect(() => {
    const fetchConsultants = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}consultants`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Assuming response.data.consultants contains the list of consultants
        setConsultants(response.data.consultants);
      } catch (error) {
        console.error("Error fetching consultants:", error);
      }
    };

    fetchConsultants();
  }, []);

  // Handle delete confirmation and consultant deletion
  const handleDelete = (consultantId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this consultant!",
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
            `${import.meta.env.VITE_API_BASE_URL}consultants/${consultantId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          Swal.fire("Deleted!", "The consultant has been deleted.", "success");
          setConsultants(consultants.filter((c) => c._id !== consultantId));
        } catch (error) {
          console.error("Error deleting consultant:", error);
          Swal.fire("Error!", "Failed to delete the consultant.", "error");
        }
      }
    });
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        All Consultants
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      <table className="table-auto w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-100">
            <th className="py-2 px-4 border-b text-left">Name</th>
            <th className="py-2 px-4 border-b text-left">Email</th>
            <th className="py-2 px-4 border-b text-left">Phone</th>
            <th className="py-2 px-4 border-b text-left">Specialization</th>
            <th className="py-2 px-4 border-b text-left">Fee</th>
            <th className="py-2 px-4 border-b text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {consultants.length > 0 ? (
            consultants.map((consultant) => (
              <tr key={consultant._id}>
                <td className="py-2 px-4 border-b">{consultant.name}</td>
                <td className="py-2 px-4 border-b">{consultant.email}</td>
                <td className="py-2 px-4 border-b">{consultant.phone}</td>
                <td className="py-2 px-4 border-b">{consultant.specialization}</td>
                <td className="py-2 px-4 border-b">{consultant.fee}</td>
                <td className="py-2 px-4 border-b">
                  <button
                    onClick={() =>
                      navigate(`/dashboard/consultant/update/${consultant._id}`)
                    }
                    className="text-blue-500 hover:text-blue-700 mr-4"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(consultant._id)}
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
                No consultants found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </DashboardLayout>
  );
}
