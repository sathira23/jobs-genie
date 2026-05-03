import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Spinner } from "flowbite-react";
import axios from "axios";
import Swal from "sweetalert2";
import logo from "../../assets/public/logo.png";

export default function SignIn() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "User",
  });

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

    if (!formData.email || !formData.password || !formData.role) {
      return Swal.fire({
        icon: "error",
        title: "Missing Fields",
        text: "Please fill out all fields.",
      });
    }

    try {
      setLoading(true);

      const loginUrl =
        formData.role === "Consultant"
          ? `${import.meta.env.VITE_API_BASE_URL}consultants/login`
          : `${import.meta.env.VITE_API_BASE_URL}users/login`;

      const response = await axios.post(loginUrl, {
        email: formData.email,
        password: formData.password,
      });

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

      Swal.fire({
        icon: "success",
        title: "Login Successful!",
      }).then(() => {
        navigate(
          userData.roleType === "Consultant"
            ? "/dashboard/consultant/profile"
            : "/"
        );
        window.location.reload();
      });

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Login Failed!",
        text: error.response?.data?.message || error.response?.data?.msg || "Try again",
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
          LOGIN
        </h2>
        <p className="auth-subtitle mb-7 text-center text-base text-slate-500 dark:text-slate-300">
          Welcome back to Job Wise
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          {/* ROLE */}
          <div className="auth-field">
            <label className="block mb-2">Select Role</label>
            <div className="role-row text-sm">
              {["User", "Consultant", "Admin", "Company", "Institution"].map((role) => (
                <label
                  key={role}
                  className="role-chip flex items-center gap-2 rounded-full border border-[#dfd2c1] bg-[#fbf8f2] px-3 py-2 text-sm text-slate-700 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                >
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={formData.role === role}
                    onChange={handleChange}
                    className="accent-orange-500"
                  />
                  <span>{role}</span>
                </label>
              ))}
            </div>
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

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="auth-action btn-primary mt-2"
          >
            {loading ? <Spinner size="sm" /> : "Log In"}
          </button>
        </form>

        <p className="auth-switch text-base text-center mt-6 text-slate-600 dark:text-slate-300">
          Don't have an account?{" "}
          <Link
            to="/sign-up"
            className="font-semibold text-orange-600 hover:text-orange-700"
          >
            Sign Up
          </Link>
        </p>

      </div>
    </div>
  );
}
