import { BrowserRouter, Routes, Route } from "react-router-dom";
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
import CompanyDetails from "./pages/company/CompanyDetails";
import ViewApplicants from "./pages/job/ViewApplicants";
import InstitutionDetails from "./pages/institution/InstitutionDetails";
import CreateCourse from "./pages/course/CourseCreate";
import AllCourses from "./pages/course/AllCourses";
import MyCourses from "./pages/course/MyCourses";
import UpdateCourse from "./pages/course/UpdateCourse";
import CourseDetails from "./pages/course/CourseDetails";
import ViewStudents from "./pages/course/ViewStudents";
import AppliedJob from "./pages/job/AppliedJob";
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

 // Get roleType from localStorage
 const roleType = JSON.parse(localStorage.getItem("user"))?.roleType;

 return (
   <BrowserRouter>
     <Header />
     <Routes>
       {/* Common Routes */}
       <Route path="/" element={<Home />} />
       <Route path="/about" element={<About />} />
       <Route path="/sign-in" element={<SignIn />} />
       <Route path="/sign-up" element={<SignUp />} />
       <Route path="/dashboard/profile" element={<MyProfile />} />
       <Route path="/friend-list" element={<FriendList />} />
       <Route path="/chat" element={<Chat />} />
       
       {/* Conditional routes based on roleType */}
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

       {roleType === "Consultant" && (
         <>
           <Route path="/dashboard/consultants/bookings" element={<BookingList />} />
           <Route path="/dashboard/consultant/profile" element={<ConsultantProfile />} />
         </>
       )}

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
           <Route path="/dashboard/post/create" element={<CreatePost />} />
         </>
       )}

       {roleType === "Institution" && (
         <>
           <Route path="/dashboard/institution/create" element={<InstitutionDetails />} />
           <Route path="/dashboard/course/create" element={<CreateCourse />} />
           <Route path="/dashboard/course/update/:courseId" element={<UpdateCourse />} />
           <Route path="/dashboard/courses" element={<MyCourses />} />
           <Route path="/dashboard/courses/applicants" element={<ViewStudents />} />
         </>
       )}

       {/* Routes for Admin if necessary */}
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

       {/* Fallback route if no match */}
       <Route path="*" element={<Home />} />
     </Routes>
     <Footers />
   </BrowserRouter>
 );
}