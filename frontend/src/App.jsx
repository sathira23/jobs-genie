import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";

import Header from "./components/public/Header";
import Footers from "./components/public/Footer";

import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import Chat from "./pages/chat/Chat";
import FriendList from "./pages/chat/FriendList";
import MyProfile from "./pages/auth/MyProfile";
import Home from "./pages/home/Home";
import About from "./pages/about/About";

import JobCreate from "./pages/job/JobCreate";
import MyJobs from "./pages/job/MyJobs";
import UpdateJob from "./pages/job/UpdateJob";
import AllJobs from "./pages/job/AllJobs";
import JobDetails from "./pages/job/JobDetails";
import ViewApplicants from "./pages/job/ViewApplicants";
import AppliedJob from "./pages/job/AppliedJob";

import CompanyDetails from "./pages/company/CompanyDetails";

import InstitutionDetails from "./pages/institution/InstitutionDetails";

import CreateCourse from "./pages/course/CourseCreate";
import AllCourses from "./pages/course/AllCourses";
import MyCourses from "./pages/course/MyCourses";
import UpdateCourse from "./pages/course/UpdateCourse";
import CourseDetails from "./pages/course/CourseDetails";
import ViewStudents from "./pages/course/ViewStudents";
import EnrolledCourses from "./pages/course/EnrolledCourses";

import AllCompany from "./pages/admin/AllCompany";
import AllInstitutions from "./pages/admin/AllInstitutions";
import AllCourse from "./pages/admin/AllCourse";
import AllJobsAdmin from "./pages/admin/AllJobs";
import CreateConsultant from "./pages/admin/CreateConsultant";
import AllConsultants from "./pages/admin/AllConsultants";
import UpdateConsultant from "./pages/admin/UpdateConsultant";

import ConsultantProfile from "./pages/auth/ConsultantProfile";
import ConsultantsList from "./pages/consultants/ConsultantsList";
import ConsultantBooking from "./pages/consultants/ConsultantBooking";
import BookingList from "./pages/consultants/BookingList";

import CreatePost from "./pages/post/CreatePost";
import AllPosts from "./pages/post/AllPosts";

export default function App() {

  // 🌙 THEME STATE
  const [darkMode, setDarkMode] = useState(false);

  // Load saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  // Apply theme change
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // Get roleType
  const roleType = JSON.parse(localStorage.getItem("user"))?.roleType;

  return (
    <BrowserRouter>

      {/* 🔥 THEME TOGGLE BUTTON */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="fixed right-5 top-5 z-[999] rounded-xl border border-orange-200/70 bg-[#fff8ef]/90 px-4 py-2 text-sm font-semibold text-orange-600 shadow-lg shadow-orange-900/10 backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white dark:border-slate-600 dark:bg-slate-800/90 dark:text-orange-300"
      >
        {darkMode ? "Light" : "Dark"}
      </button>

      <Header />

      <Routes>

        {/* Common Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/dashboard/profile" element={<MyProfile />} />

        {/* Company */}
        {roleType === "Company" && (
          <>
            <Route path="/dashboard/job/create" element={<JobCreate />} />
            <Route path="/dashboard/job/update/:jobId" element={<UpdateJob />} />
            <Route path="/dashboard/jobs" element={<MyJobs />} />
            <Route path="/dashboard/job/applicants" element={<ViewApplicants />} />
            <Route path="/dashboard/company/create" element={<CompanyDetails />} />
            <Route path="/dashboard/course/create" element={<CreateCourse />} />
            <Route path="/dashboard/course/update/:courseId" element={<UpdateCourse />} />
            <Route path="/dashboard/courses" element={<MyCourses />} />
          </>
        )}

        {/* Consultant */}
        {roleType === "Consultant" && (
          <>
            <Route path="/dashboard/consultants/bookings" element={<BookingList />} />
            <Route path="/dashboard/consultant/profile" element={<ConsultantProfile />} />
          </>
        )}

        {/* User */}
        {roleType === "User" && (
          <>
            <Route path="/applied/jobs" element={<AppliedJob />} />
            <Route path="/applied/courses" element={<EnrolledCourses />} />
            <Route path="/posts" element={<AllPosts />} />
            <Route path="/jobs" element={<AllJobs />} />
            <Route path="/job/:id" element={<JobDetails />} />
            <Route path="/courses" element={<AllCourses />} />
            <Route path="/course/:id" element={<CourseDetails />} />
            <Route path="/consultants" element={<ConsultantsList />} />
            <Route path="/consultants/:id" element={<ConsultantBooking />} />
            <Route path="/friend-list" element={<FriendList />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/dashboard/post/create" element={<CreatePost />} />
          </>
        )}

        {/* Institution */}
        {roleType === "Institution" && (
          <>
            <Route path="/dashboard/institution/create" element={<InstitutionDetails />} />
            <Route path="/dashboard/course/create" element={<CreateCourse />} />
            <Route path="/dashboard/course/update/:courseId" element={<UpdateCourse />} />
            <Route path="/dashboard/courses" element={<MyCourses />} />
            <Route path="/dashboard/courses/applicants" element={<ViewStudents />} />
          </>
        )}

        {/* Admin */}
        {roleType === "Admin" && (
          <>
            <Route path="/dashboard/company/all" element={<AllCompany />} />
            <Route path="/dashboard/institutions/all" element={<AllInstitutions />} />
            <Route path="/dashboard/courses/all" element={<AllCourse />} />
            <Route path="/dashboard/course/update/:courseId" element={<UpdateCourse />} />
            <Route path="/dashboard/jobs/all" element={<AllJobsAdmin />} />
            <Route path="/dashboard/job/update/:jobId" element={<UpdateJob />} />
            <Route path="/dashboard/consultant/create" element={<CreateConsultant />} />
            <Route path="/dashboard/consultant/all" element={<AllConsultants />} />
            <Route path="/dashboard/consultant/update/:id" element={<UpdateConsultant />} />
          </>
        )}

        {/* Fallback */}
        <Route path="*" element={<Home />} />

      </Routes>

      <Footers />
    </BrowserRouter>
  );
}
