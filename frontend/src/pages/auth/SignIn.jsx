import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Label, Spinner, TextInput } from "flowbite-react";
import axios from "axios";
import Swal from "sweetalert2";
import logo from "../../assets/public/logo.png";
import background from "../../assets/public/background.png";

export default function SignIn() {
  // Include a role property; default to "User"
  const [formData, setFormData] = useState({ email: "", password: "", role: "User" });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const navigate = useNavigate();

  // Handle input changes (using e.target.name for radio inputs)
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id || e.target.name]: e.target.value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password || !formData.role) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all fields.",
      });
    }

    try {
      setLoading(true);
      setErrorMessage(null);

      // Determine the API endpoint based on the selected role
      const loginUrl =
        formData.role === "Consultant"
          ? `${import.meta.env.VITE_API_BASE_URL}consultants/login`
          : `${import.meta.env.VITE_API_BASE_URL}users/login`;

      // API call for login
      const response = await axios.post(loginUrl, {
        email: formData.email,
        password: formData.password,
      });

      // Check for an error message in response
      if (response.data?.msg) {
        setLoading(false);
        return Swal.fire({
          icon: "error",
          title: "Login Failed!",
          text: response.data.msg,
          confirmButtonText: "OK",
          confirmButtonColor: "#FF0000",
        });
      }

      // Handle response based on role; assume API returns "user" for normal logins and "consultant" for consultant login
      let token, userData;
      if (formData.role === "Consultant") {
        token = response.data.token;
        const consultant = response.data.consultant;
        userData = {
          _id: consultant._id,
          fullName: consultant.name,
          email: consultant.email,
          roleType: "Consultant",
        };
      } else {
        token = response.data.token;
        const user = response.data.user;
        userData = {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          roleType: user.roleType,
        };
      }

      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", token);
      setLoading(false);

      Swal.fire({
        icon: "success",
        title: "Login Successful!",
        text: "You have successfully logged in.",
        confirmButtonText: "OK",
        confirmButtonColor: "#006400",
      }).then(() => {
        // Navigate based on the user's roleType
        switch (userData.roleType) {
          case "Admin":
            navigate("/dashboard/profile");
            break;
          case "User":
            navigate("/");
            break;
          case "Consultant":
            navigate("/dashboard/consultant/profile");
            break;
          case "Company":
            navigate("/dashboard/profile");
            break;
          case "Institution":
            navigate("/dashboard/profile");
            break;
          default:
            navigate("/");
            break;
        }
        window.location.reload();
      });
    } catch (error) {
      setLoading(false);
      let errorMsg = "Login failed. Please try again.";
      if (error.response && error.response.data && error.response.data.msg) {
        errorMsg = error.response.data.msg;
      }
      Swal.fire({
        icon: "error",
        title: "Login Failed!",
        text: errorMsg,
        confirmButtonText: "OK",
        confirmButtonColor: "#FF0000",
      });
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${background})` }}
    >
      <div className="flex flex-col items-center p-8 max-w-lg w-full glassmorphism rounded-lg shadow-2xl mx-8 ">
        <img src={logo} alt="Logo" className="h-16 mb-5" />
        <div className="text-4xl mb-3 text-center font-serif">LOGIN</div>
        <hr className="shadow-lg mb-2 w-full bg-white" />
        <form className="flex flex-col gap-4 w-full" onSubmit={handleSubmit}>
          {/* Role Selection */}
          <div className="mb-4">
            <Label value="Select Role:" className="text-black" />
            <div className="flex items-center gap-4 mt-2">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="role"
                  value="User"
                  checked={formData.role === "User"}
                  onChange={handleChange}
                  className="form-radio"
                />
                <span className="ml-2">User</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="role"
                  value="Consultant"
                  checked={formData.role === "Consultant"}
                  onChange={handleChange}
                  className="form-radio"
                />
                <span className="ml-2">Consultant</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="role"
                  value="Admin"
                  checked={formData.role === "Admin"}
                  onChange={handleChange}
                  className="form-radio"
                />
                <span className="ml-2">Admin</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="role"
                  value="Company"
                  checked={formData.role === "Company"}
                  onChange={handleChange}
                  className="form-radio"
                />
                <span className="ml-2">Company</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="role"
                  value="Institution"
                  checked={formData.role === "Institution"}
                  onChange={handleChange}
                  className="form-radio"
                />
                <span className="ml-2">Institute</span>
              </label>
            </div>
          </div>
          <div>
            <Label value="Email :" className="text-black" />
            <TextInput
              type="email"
              placeholder="Enter Email Address"
              id="email"
              className="mt-1"
              required
              onChange={handleChange}
            />
          </div>
          <div>
            <Label value="Password :" className="text-black" />
            <TextInput
              type="password"
              placeholder="Enter Password"
              id="password"
              className="mt-1"
              required
              onChange={handleChange}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 p-3 rounded-lg text-white font-semibold shadow-md transition-all duration-300"
          >
            {loading ? (
              <>
                <Spinner size="sm" />
                <span className="pl-3">Loading...</span>
              </>
            ) : (
              "Log In"
            )}
          </button>
        </form>
        <div className="flex gap-2 text-sm mt-5 font-serif text-black">
          <span>Do not have an account?</span>
          <Link to="/sign-up" className="text-orange-500">
            Sign Up
          </Link>
        </div>
        {/* Optional Alert display if errorMessage is set */}
        {errorMessage && (
          <Alert className="mt-5 w-full" color="failure">
            {errorMessage}
          </Alert>
        )}
      </div>
    </div>
  );
}
