import { useState, useEffect } from "react";
import axios from "axios";
import { TextInput, Label, Spinner } from "flowbite-react";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { onlyNumbers } from "../../utils/numberValidation";

export default function InstitutionDetails() {
  const [institutionDetails, setInstitutionDetails] = useState({
    institutionName: "",
    location: "",
    startDate: "",
    mobile: "",
    email: "",
    logo: null, // Can be a file (new upload) or URL (existing)
  });
  const [loading, setLoading] = useState(false);
  const [isInstitutionCreated, setIsInstitutionCreated] = useState(false);

  // Function to fetch existing institution details
  const fetchInstitutionDetails = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}institution/institution`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.institution) {
        const institution = response.data.institution;
        setInstitutionDetails({
          institutionName: institution.institutionName,
          location: institution.location,
          startDate: institution.startDate
            ? institution.startDate.split("T")[0]
            : "",
          mobile: institution.mobile,
          email: institution.email,
          logo: institution.logo,
        });
        setIsInstitutionCreated(true);
      } else {
        setIsInstitutionCreated(false);
      }
    } catch (error) {
      console.error("Error fetching institution details", error);
    }
  };

  useEffect(() => {
    fetchInstitutionDetails();
  }, []);

  // Handle change for text inputs
  const handleChange = (e) => {
    const value =
      e.target.name === "mobile" ? onlyNumbers(e.target.value) : e.target.value;

    setInstitutionDetails({
      ...institutionDetails,
      [e.target.name]: value,
    });
  };

  // Handle file input change for logo upload
  const handleFileChange = (e) => {
    setInstitutionDetails({
      ...institutionDetails,
      logo: e.target.files[0],
    });
  };

  // Handle date change for startDate
  const handleDateChange = (e) => {
    setInstitutionDetails({
      ...institutionDetails,
      startDate: e.target.value,
    });
  };

  // Handle form submission to create or update institution details
  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("institutionName", institutionDetails.institutionName);
    formData.append("location", institutionDetails.location);
    formData.append("startDate", institutionDetails.startDate);
    formData.append("mobile", institutionDetails.mobile);
    formData.append("email", institutionDetails.email);
    if (institutionDetails.logo) {
      formData.append("logo", institutionDetails.logo);
    }

    try {
      setLoading(true);
      let response;
      if (isInstitutionCreated) {
        response = await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}institution/update`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}institution/create`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }
      if (response.status === 200 || response.status === 201) {
        Swal.fire({
          icon: "success",
          title: `Institution ${isInstitutionCreated ? "Updated" : "Created"}!`,
          text: `Your institution details have been ${
            isInstitutionCreated ? "updated" : "created"
          } successfully.`,
        });
        // Refetch details after update
        fetchInstitutionDetails();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        {isInstitutionCreated
          ? "Update Institution Details"
          : "Create Institution"}
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left column: Form */}
        <div className="w-full md:w-1/2">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="mb-4">
              <Label value="Institution Name" />
              <TextInput
                name="institutionName"
                value={institutionDetails.institutionName}
                onChange={handleChange}
                required
                placeholder="Enter Institution Name"
                className="w-full"
              />
            </div>
            <div className="mb-4">
              <Label value="Location" />
              <TextInput
                name="location"
                value={institutionDetails.location}
                onChange={handleChange}
                required
                placeholder="Enter Location"
                className="w-full"
              />
            </div>
            <div className="mb-4">
              <Label value="Mobile Number" />
              <TextInput
                type="tel"
                name="mobile"
                value={institutionDetails.mobile}
                onChange={handleChange}
                required
                placeholder="Enter Mobile Number"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={15}
                className="w-full"
              />
            </div>
            <div className="mb-4">
              <Label value="Email" />
              <TextInput
                name="email"
                value={institutionDetails.email}
                onChange={handleChange}
                required
                placeholder="Enter Email Address"
                className="w-full"
              />
            </div>
            <div className="mb-4">
              <Label value="Start Date" />
              <TextInput
                type="date"
                name="startDate"
                value={institutionDetails.startDate}
                onChange={handleDateChange}
                required
                className="w-full"
              />
            </div>
            <div className="mb-4">
              <Label value="Logo" />
              <input
                type="file"
                name="logo"
                onChange={handleFileChange}
                className="w-full mt-1 border rounded-md bg-slate-100"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 mt-8"
            >
              {loading ? (
                <Spinner size="sm" />
              ) : isInstitutionCreated ? (
                "Update Institution"
              ) : (
                "Create Institution"
              )}
            </button>
          </form>
        </div>

        {/* Right column: Logo Preview */}
        <div className="w-full md:w-1/2 flex justify-center items-center mt-10">
          {institutionDetails.logo ? (
            <img
              src={
                typeof institutionDetails.logo === "string"
                  ? institutionDetails.logo
                  : URL.createObjectURL(institutionDetails.logo)
              }
              alt="Institution Logo"
              className="w-80 h-80 mb-4 object-cover rounded-full"
            />
          ) : (
            <img
              src="https://img.freepik.com/free-photo/layout-icon-front-side_187299-45683.jpg?t=st=1743654658~exp=1743658258~hmac=1746320ad6aeb16e7388eb5fe1b1d67f4f88204f3e5ff875a69433f7cebe0aae&w=826"
              alt="Placeholder Logo"
              className="w-80 h-80 mb-4 object-cover rounded-full"
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
