import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { TextInput, Label, Spinner, Textarea } from "flowbite-react";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { onlyNumbers } from "../../utils/numberValidation";

export default function UpdateConsultant() {
  const { id } = useParams(); // consultant id
  const navigate = useNavigate();

  // Initial form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    fee: "",
    bio: "",
  });
  
  // State to hold the existing profile picture URL 
  // and a new file if the user chooses to update it.
  const [currentPhoto, setCurrentPhoto] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Fetch consultant details on mount
  useEffect(() => {
    const fetchConsultant = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}consultants/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const consultant = response.data.consultant;
        setFormData({
          name: consultant.name,
          email: consultant.email,
          phone: consultant.phone,
          specialization: consultant.specialization,
          fee: consultant.fee,
          bio: consultant.bio,
        });
        setCurrentPhoto(consultant.profilePicture); 
        setFetching(false);
      } catch (error) {
        console.error("Error fetching consultant details:", error);
        setFetching(false);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.response?.data?.message || "Failed to fetch consultant details.",
        });
      }
    };

    fetchConsultant();
  }, [id]);

  // Handle text input changes
  const handleChange = (e) => {
    const value =
      e.target.name === "phone" ? onlyNumbers(e.target.value) : e.target.value;

    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  // Handle file input change
  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setPhotoFile(e.target.files[0]);
    }
  };

  // Handle form submission: convert the data to FormData
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.specialization ||
      !formData.fee ||
      !formData.bio
    ) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all required fields.",
      });
    }

    try {
      setLoading(true);
      // Create FormData and append form fields
      const data = new FormData();
      for (const key in formData) {
        data.append(key, formData[key]);
      }
      // If a new photo file was selected, append it. Otherwise, append the currentPhoto URL.
      if (photoFile) {
        data.append("profilePicture", photoFile);
      } else {
        data.append("profilePicture", currentPhoto);
      }

      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}consultants/${id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status !== 200) {
        return Swal.fire({
          icon: "error",
          title: "Consultant Update Failed",
          text:
            response.data.message || "Something went wrong. Please try again.",
        });
      }

      setLoading(false);

      Swal.fire({
        icon: "success",
        title: "Consultant Updated!",
        text: "The consultant has been successfully updated.",
        confirmButtonText: "OK",
        confirmButtonColor: "#006400",
      }).then(() => {
        navigate("/consultants");
      });
    } catch (error) {
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.response?.data?.message || "Server error. Please try again.",
      });
    }
  };

  if (fetching) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-full">
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        Update Consultant
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left Column */}
          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Name" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>

            <div className="mb-4">
              <Label value="Email" className="text-black" />
              <TextInput
                type="email"
                placeholder="Enter Email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="mt-1 w-full"
                disabled  // You might want to disable email if it's unique
              />
            </div>

            <div className="mb-4">
              <Label value="Phone" className="text-black" />
              <TextInput
                type="tel"
                placeholder="Enter Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={15}
                className="mt-1 w-full"
              />
            </div>

            <div className="mb-4">
              <Label value="Specialization" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Specialization"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>

            <div className="mb-4">
              <Label value="Fee" className="text-black" />
              <TextInput
                type="number"
                placeholder="Enter Fee"
                name="fee"
                value={formData.fee}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Bio" className="text-black" />
              <Textarea
                rows={10}
                placeholder="Enter Bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                required
                className="mt-1 w-full"
              />
            </div>

            <div className="mb-4">
              <Label value="Profile Picture" className="text-black" />
              {/* Show current profile picture preview if exists */}
              {currentPhoto && !photoFile && (
                <div className="mb-2">
                  <img
                    src={currentPhoto}
                    alt="Current Profile"
                    className="w-32 h-32 object-cover rounded"
                  />
                </div>
              )}
              {/* Show preview for newly selected file */}
              {photoFile && (
                <div className="mb-2">
                  <img
                    src={URL.createObjectURL(photoFile)}
                    alt="New Profile Preview"
                    className="w-32 h-32 object-cover rounded"
                  />
                </div>
              )}
              <input
                type="file"
                name="profilePicture"
                accept="image/*"
                onChange={handlePhotoChange}
                className="w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300"
              >
                {loading ? <Spinner size="sm" /> : "Update Consultant"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
