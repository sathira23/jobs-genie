import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import Loading from "../../components/public/Loading";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { onlyNumbers } from "../../utils/numberValidation";

const ConsultantProfile = () => {
  // State for consultant details
  const [consultantDetails, setConsultantDetails] = useState(null);
  
  // Editable fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [bio, setBio] = useState("");
  const [fee, setFee] = useState("");
  const [availability, setAvailability] = useState(true);
  
  // Profile picture – existing URL and new upload file
  const [profilePicture, setProfilePicture] = useState("");
  const [newPhotoFile, setNewPhotoFile] = useState(null);
  
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  // Fetch consultant details on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    // Get consultant details from local storage (assumes consultant details saved from login)
    const storedConsultant = localStorage.getItem("user")
      ? JSON.parse(localStorage.getItem("user"))
      : null;
      
    if (!token || !storedConsultant || storedConsultant.roleType !== "Consultant") {
      setMessage("Please sign in as a consultant to update your profile.");
      setInitialLoading(false);
      return;
    }

    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}consultants/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const data = res.data.consultant;
        setConsultantDetails(data);
        // Pre-fill editable fields
        setName(data.name || "");
        setPhone(onlyNumbers(data.phone || ""));
        setSpecialization(data.specialization || "");
        setBio(data.bio || "");
        setFee(data.fee || "");
        setAvailability(data.availability ?? true);
        setProfilePicture(data.profilePicture || "");
        localStorage.setItem(
          "user",
          JSON.stringify({
            ...storedConsultant,
            _id: data._id,
            fullName: data.name,
            email: data.email,
            roleType: "Consultant",
          })
        );
      })
      .catch((error) => {
        console.error("Error fetching consultant details:", error);
        setMessage(
          error.response?.data?.message ||
            "Error fetching consultant details. Please sign in again as a consultant."
        );
      })
      .finally(() => {
        setInitialLoading(false);
      });
  }, []);
  
  // Handle file input change for new profile picture
  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setNewPhotoFile(e.target.files[0]);
      // Preview the new file immediately
      setProfilePicture(URL.createObjectURL(e.target.files[0]));
    }
  };
  
  // Handle form submission to update consultant details
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const token = localStorage.getItem("token");
    // Prepare form data with only editable fields
    const formData = new FormData();
    formData.append("name", name);
    formData.append("phone", phone);
    formData.append("specialization", specialization);
    formData.append("bio", bio);
    formData.append("fee", fee);
    formData.append("availability", availability);
    // If new profile photo is selected, add it to FormData; otherwise, the old URL remains on record.
    if (newPhotoFile) {
      formData.append("profilePicture", newPhotoFile);
    }
    
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}consultants/${consultantDetails._id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Consultant details updated successfully.",
          confirmButtonText: "OK",
          confirmButtonColor: "#006400",
        });
        // Optionally, update state with latest details:
        setConsultantDetails(response.data.consultant);
        const storedUser = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user"))
          : null;
        if (storedUser) {
          localStorage.setItem(
            "user",
            JSON.stringify({
              ...storedUser,
              fullName: response.data.consultant.name,
            })
          );
        }
      }
    } catch (error) {
      console.error("Error updating consultant details:", error);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message || "Error updating consultant details. Please try again.",
        confirmButtonText: "OK",
        confirmButtonColor: "#FF0000",
      });
    } finally {
      setLoading(false);
    }
  };
  
  if (initialLoading) {
    return (
      <DashboardLayout>
        <Loading />
      </DashboardLayout>
    );
  }

  if (!consultantDetails) {
    return (
      <DashboardLayout>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {message}
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        Update Consultant Profile
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />
      
      {message && <p className="text-red-500 text-center mb-4">{message}</p>}
      
      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left Column */}
          <div className="flex flex-col w-full">
            <div className="mb-4">
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700"
              >
                Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={consultantDetails.email}
                disabled
                className="w-full mt-1 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700"
              >
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Enter Phone"
                value={phone}
                onChange={(e) => setPhone(onlyNumbers(e.target.value))}
                required
                className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="specialization"
                className="block text-sm font-medium text-gray-700"
              >
                Specialization
              </label>
              <input
                id="specialization"
                type="text"
                placeholder="Enter Specialization"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                required
                className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="fee"
                className="block text-sm font-medium text-gray-700"
              >
                Fee
              </label>
              <input
                id="fee"
                type="number"
                placeholder="Enter Fee"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                required
                className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="availability"
                className="block text-sm font-medium text-gray-700"
              >
                Availability
              </label>
              <select
                id="availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value === "true")}
                className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="true">Available</option>
                <option value="false">Not Available</option>
              </select>
            </div>
            <div className="mb-4">
              <label
                htmlFor="profilePicture"
                className="block text-sm font-medium text-gray-700"
              >
                Update Profile Picture
              </label>
              <input
                id="profilePicture"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          {/* Right Column: Editable Fields */}
          <div className="flex flex-col w-full">
           
            <div className="mb-4">
              <label
                htmlFor="bio"
                className="block text-sm font-medium text-gray-700"
              >
                Bio
              </label>
              <textarea
                id="bio"
                rows={6}
                placeholder="Enter Bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                required
                className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>
           
            <div className="flex justify-center mt-4">
              {profilePicture && (
                <img
                  src={profilePicture}
                  alt="Profile Preview"
                  className="w-full h-64 object-cover rounded-lg"
                />
              )}
            </div>
            <div className="mb-4 mt-8">
              <button
                type="submit"
                disabled={loading}
                className="w-full p-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-blue-500 mt-0.5"
              >
                {loading ? "Updating..." : "Update Profile"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
};

export default ConsultantProfile;
