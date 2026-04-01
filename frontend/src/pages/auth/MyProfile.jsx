import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import Loading from "../../components/public/Loading";
import DashboardLayout from "../../components/dashboard/DashboardLayout";

const MyProfile = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [profilePicture, setProfilePicture] = useState(null); // Can be a file or URL
  const [resumeUrl, setResumeUrl] = useState(""); // Existing resume PDF URL from backend
  const [resumeFile, setResumeFile] = useState(null); // New resume file for upload
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch user details function
  const fetchUserDetails = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}users`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const userData = response.data;
      setFullName(userData.fullName);
      setEmail(userData.email);
      setAge(userData.age);
      setGender(userData.gender);
      setProfilePicture(userData.profilePicture); // Set profile picture URL
      setResumeUrl(userData.resume); // Set resume PDF URL if available
    } catch (err) {
      console.error("Failed to fetch user details:", err);
      setMessage("Error fetching profile details");
    }
  };

  // Fetch user details when the component mounts
  useEffect(() => {
    fetchUserDetails();
  }, []);

  // Handle file change for profile picture upload
  const handleProfilePictureChange = (e) => {
    setProfilePicture(e.target.files[0]);
  };

  // Handle file change for resume upload
  const handleResumeChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  // Function to view the existing resume
  const handleViewResume = () => {
    if (resumeUrl) {
      // Replace backslashes with forward slashes
      const fixedResumeUrl = resumeUrl.replace(/\\/g, "/");
      // If the URL doesn't already start with "http", then prepend your base URL
      const fullUrl = fixedResumeUrl.startsWith("http")
        ? fixedResumeUrl
        : `http://localhost:5000/${fixedResumeUrl}`;
      window.open(fullUrl, "_blank");
    }
  };

  // Handle profile update submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("age", age);
    formData.append("gender", gender);

    // If there's a new profile picture file selected, append it to the formData
    if (profilePicture && typeof profilePicture !== "string") {
      formData.append("profilePicture", profilePicture);
    }

    // If a new resume file is selected, append it to the formData
    if (resumeFile) {
      formData.append("resume", resumeFile);
    }

    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}users/update`,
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
          title: "Success!",
          text: "Profile updated successfully!",
          icon: "success",
          confirmButtonText: "Cool",
        });
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      Swal.fire({
        title: "Oops...",
        text: "Error updating profile. Please try again.",
        icon: "error",
        confirmButtonText: "Try Again",
      });
    } finally {
      setLoading(false);
      fetchUserDetails();
    }
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl mb-3 text-center font-serif text-orange-500">
        My Profile
      </h2>
      <hr className="shadow-lg mb-4 w-full bg-gray-300" />

      {message && <p className="text-red-500 text-center mb-4">{message}</p>}

      {loading ? (
        <Loading />
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="flex gap-6 w-full">
            <div className="flex flex-col w-full">
              <div className="mb-4">
                <label
                  htmlFor="fullName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mb-4">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mb-4">
                <label
                  htmlFor="gender"
                  className="block text-sm font-medium text-gray-700"
                >
                  Gender
                </label>
                <select
                  required
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="mb-4">
                <label
                  htmlFor="age"
                  className="block text-sm font-medium text-gray-700"
                >
                  Age
                </label>
                <input
                  required
                  id="age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mb-4">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex flex-row gap-4 w-full">
                <div className="mb-4">
                  <label
                    htmlFor="profilePicture"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Profile Picture
                  </label>
                  <input
                    id="profilePicture"
                    type="file"
                    onChange={handleProfilePictureChange}
                    className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="resume"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Resume (PDF)
                  </label>
                  <input
                    id="resume"
                    type="file"
                    accept="application/pdf"
                    onChange={handleResumeChange}
                    className="w-full mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="mb-4 mt-4">
                <button
                  type="submit"
                  className="w-full p-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Update Profile
                </button>
              </div>
            </div>

            {/* Profile Picture & Resume Preview */}
            <div className="flex flex-col w-full">
              <div className="flex mt-6 justify-center">
                {profilePicture ? (
                  // If profilePicture is a file object, use URL.createObjectURL for preview
                  typeof profilePicture === "object" ? (
                    <img
                      src={URL.createObjectURL(profilePicture)}
                      alt="Profile Preview"
                      className="w-full h-80 mb-4 object-cover rounded-lg"
                    />
                  ) : (
                    <img
                      src={profilePicture}
                      alt="Profile Picture"
                      className="w-full h-80 mb-4 object-cover rounded-lg"
                    />
                  )
                ) : (
                  <img
                    src="https://img.freepik.com/free-photo/positive-redhead-teenager-girl-technology-user-holds-mobile-phone-sends-text-messages-looks-aside-gladfully-wears-blue-hat-jumper-looks-thoughtfully-aside-breaks-through-blue-paper-hole_273609-46493.jpg?t=st=1743580299~exp=1743583899~hmac=80ecee057ce56a71023210eae4d5683f687cf675c43035ebff12f3819efcad50&w=996"
                    alt="Profile Picture"
                    className="w-full h-80 mb-4 object-cover rounded-lg"
                  />
                )}
              </div>
              <div className="flex mt-2 w-full justify-center">
                {resumeUrl && (
                  <div className="mb-4 w-full flex justify-center">
                    <button
                      type="button"
                      onClick={handleViewResume}
                      className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 w-full"
                    >
                      View Resume
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};

export default MyProfile;
