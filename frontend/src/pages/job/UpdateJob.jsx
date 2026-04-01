import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { TextInput, Label, Select, Spinner } from "flowbite-react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function UpdateJob() {
  const [formData, setFormData] = useState({
    title: "",
    email: "",
    phoneNumber: "",
    experienceYears: "",
    description: "",
    requirements: "",
    logo: "",
    category: "",
    location: "",
    jobType: "",
    salaryRange: "",
  });
  const [loading, setLoading] = useState(false);
  const { jobId } = useParams();
  const navigate = useNavigate();

  // Fetch the current job details
  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}jobs/${jobId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setFormData(response.data); // Populate the form with existing job data
      } catch (error) {
        console.error("Error fetching job details:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch job details. Please try again.",
        });
      }
    };
    fetchJobDetails();
  }, [jobId]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value.trim(),
    });
  };

  const handleCategoryChange = (value) => {
    setFormData({
      ...formData,
      category: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.title ||
      !formData.description ||
      !formData.requirements ||
      !formData.category ||
      !formData.jobType ||
      !formData.salaryRange
    ) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all fields.",
      });
    }

    try {
      setLoading(true);
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}jobs/update/${jobId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.status !== 200) {
        return Swal.fire({
          icon: "error",
          title: "Job Update Failed",
          text:
            response.data.message || "Something went wrong. Please try again.",
        });
      }

      setLoading(false);

      Swal.fire({
        icon: "success",
        title: "Job Updated!",
        text: "Your job post has been successfully updated.",
        confirmButtonText: "OK",
        confirmButtonColor: "#006400",
      }).then(() => {
        navigate("/dashboard/jobs");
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
        Update Job Post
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
                onChange={(e) => handleCategoryChange(e.target.value)}
                value={formData.category}
                required
              >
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
                onChange={handleChange}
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
              className="w-full bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-white font-semibold shadow-md transition-all duration-300 mt-5"
            >
              {loading ? <Spinner size="sm" /> : "Update Job Post"}
            </button>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
