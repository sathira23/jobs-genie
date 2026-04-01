import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { TextInput, Label, Spinner, Select } from "flowbite-react";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function CreateJob() {
  const [formData, setFormData] = useState({
    title: "",
    email: "",
    phoneNumber: "",
    experienceYears: "",
    description: "",
    requirements: "",
    category: "",
    location: "",
    salaryRange: "",
    jobType: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle input field change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value.trim(),
    });
  };

  // Handle category change
  const handleCategoryChange = (value) => {
    setFormData({
      ...formData,
      category: value,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.title ||
      !formData.description ||
      !formData.requirements ||
      !formData.category ||
      !formData.salaryRange ||
      !formData.jobType
    ) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all fields.",
      });
    }

    const jobData = new FormData();
    jobData.append("title", formData.title);
    jobData.append("email", formData.email);
    jobData.append("phoneNumber", formData.phoneNumber);
    jobData.append("experienceYears", formData.experienceYears);
    jobData.append("description", formData.description);
    jobData.append("requirements", formData.requirements);
    jobData.append("category", formData.category);
    jobData.append("location", formData.location);
    jobData.append("salaryRange", formData.salaryRange);
    jobData.append("jobType", formData.jobType);

    try {
      setLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}jobs/create`,
        jobData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data", // Important for file uploads
          },
        }
      );

      if (response.status !== 201) {
        return Swal.fire({
          icon: "error",
          title: "Job Creation Failed",
          text:
            response.data.message || "Something went wrong. Please try again.",
        });
      }

      setLoading(false);

      Swal.fire({
        icon: "success",
        title: "Job Created!",
        text: "Your job post has been successfully created.",
        confirmButtonText: "OK",
        confirmButtonColor: "#006400",
      }).then(() => {
        navigate("/jobs"); // Navigate to job list page
      });
    } catch (error) {
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response
          ? error.response.data.message
          : "Server error. Please try again.",
      });
    }
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        Create Job Post
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      <form className="w-full" onSubmit={handleSubmit}>
        <div className="flex w-full gap-6">
          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Job Title" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Job Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>

            <div className="mb-4">
              <Label value="Experience (in years)" className="text-black" />
              <TextInput
                type="number"
                placeholder="Experience in years"
                name="experienceYears"
                value={formData.experienceYears}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>

            <div className="mb-4">
              <Label value="Category" className="text-black" />
              <Select
                name="category"
                className="mt-1"
                onChange={(e) => handleCategoryChange(e.target.value)}
                value={formData.category}
                required
              >
                <option value="">Select</option>
                <option value="Engineering">Engineering</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Design">Design</option>
                <option value="HR">HR</option>
              </Select>
            </div>

            <div className="mb-4">
              <Label value="Job Type" className="text-black" />
              <Select
                name="jobType"
                className="mt-1"
                onChange={(e) =>
                  setFormData({ ...formData, jobType: e.target.value })
                }
                value={formData.jobType}
                required
              >
                <option value="">Select</option>
                <option value="Full-Time">Full-time</option>
                <option value="Part-Time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Freelance">Freelance</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-col w-full">
            <div className="mb-4">
              <Label value="Job Description" className="text-black" />
              <TextInput
                type="text"
                placeholder="Describe the job"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>

            <div className="mb-4">
              <Label value="Job Requirements" className="text-black" />
              <TextInput
                type="text"
                placeholder="Job requirements"
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>

            <div className="mb-4">
              <Label value="Salary Range" className="text-black" />
              <TextInput
                type="text"
                placeholder="Enter Salary Range"
                name="salaryRange"
                value={formData.salaryRange}
                onChange={handleChange}
                required
                className="mt-1"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 mt-7"
            >
              {loading ? <Spinner size="sm" /> : "Create Job Post"}
            </button>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
