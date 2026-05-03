import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { TextInput, Label, Spinner, Textarea } from "flowbite-react";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { onlyNumbers } from "../../utils/numberValidation";

export default function CreateConsultant() {
  // Added "password" field in formData
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    fee: "",
    bio: "",
  });
  // Separate state to store the uploaded file
  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle text input changes
  const handleChange = (e) => {
    const value =
      e.target.name === "phone"
        ? onlyNumbers(e.target.value)
        : e.target.value.trim();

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

    // Validate required fields, including the new password field
    if (
      !formData.name ||
      !formData.email ||
      !formData.password ||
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
      // Create FormData instance and append form fields
      const data = new FormData();
      for (const key in formData) {
        data.append(key, formData[key]);
      }
      // If a photo file was selected, append it with the key "profilePicture"
      if (photoFile) {
        data.append("profilePicture", photoFile);
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}consultants`,
        data,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status !== 201) {
        return Swal.fire({
          icon: "error",
          title: "Consultant Creation Failed",
          text:
            response.data.message || "Something went wrong. Please try again.",
        });
      }

      setLoading(false);

      Swal.fire({
        icon: "success",
        title: "Consultant Created!",
        text: "The consultant has been successfully created.",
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

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        Create Consultant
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
              />
            </div>
            
            {/* New Password Field */}
            <div className="mb-4">
              <Label value="Password" className="text-black" />
              <TextInput
                type="password"
                placeholder="Enter Password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="mt-1 w-full"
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
              <input
                type="file"
                name="profilePicture"
                accept="image/*"
                onChange={handlePhotoChange}
                className="w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mt-0.5">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 mt-6"
              >
                {loading ? <Spinner size="sm" /> : "Create Consultant"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
