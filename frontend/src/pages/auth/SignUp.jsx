import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Spinner } from "flowbite-react";
import axios from "axios";
import Swal from "sweetalert2";
import logo from "../../assets/public/logo.png";

export default function SignUp() {
  const [formData, setFormData] = useState({ roleType: "User" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name || e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.fullName ||
      !formData.email ||
      !formData.password ||
      !formData.roleType
    ) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all fields.",
      });
    }

    try {
      setLoading(true);

      const registerUrl =
        formData.roleType === "Consultant"
          ? `${import.meta.env.VITE_API_BASE_URL}consultants/register`
          : `${import.meta.env.VITE_API_BASE_URL}users/register`;

      const response = await axios.post(registerUrl, formData);

      if (response.status !== 201) {
        throw new Error("Registration failed");
      }

      Swal.fire({
        icon: "success",
        title: "Account Created!",
      }).then(() => {
        navigate("/sign-in");
      });

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.response?.data?.message || "Server error. Try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell min-h-screen flex items-center justify-center px-4 py-16 transition-all">

      <div className="auth-card card w-full max-w-[720px]">

        <img src={logo} alt="Logo" className="auth-logo h-20 mx-auto mb-5" />

        <h2 className="auth-title text-3xl font-bold text-center mb-2 tracking-wide text-slate-950 dark:text-white">
          CREATE ACCOUNT
        </h2>
        <p className="auth-subtitle mb-7 text-center text-base text-slate-500 dark:text-slate-300">
          Start your Job Wise journey
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          {/* FULL NAME */}
          <div className="auth-field">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              placeholder="Enter Full Name"
              onChange={handleChange}
              className="input-modern mt-1"
              required
            />
          </div>

          {/* EMAIL */}
          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              onChange={handleChange}
              className="input-modern mt-1"
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              onChange={handleChange}
              className="input-modern mt-1"
              required
            />
          </div>

          {/* ROLE */}
          <div className="auth-field">
            <label>User Type</label>
            <select
              name="roleType"
              onChange={handleChange}
              className="input-modern mt-1"
              defaultValue="User"
            >
              <option value="User">User</option>
              <option value="Admin">Admin</option>
              <option value="Consultant">Consultant</option>
              <option value="Company">Company</option>
              <option value="Institution">Institution</option>
            </select>
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="auth-action btn-primary mt-2"
          >
            {loading ? <Spinner size="sm" /> : "Create Account"}
          </button>

        </form>

        <p className="auth-switch text-base text-center mt-6 text-slate-600 dark:text-slate-300">
          Already have an account?{" "}
          <Link
            to="/sign-in"
            className="font-semibold text-orange-600 hover:text-orange-700"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}
