import { Link, useLocation, useNavigate } from "react-router-dom";
import { Avatar, Button, Dropdown, Navbar } from "flowbite-react";
import logo from "../../assets/public/logo.png";
import { useEffect, useState } from "react";

export default function Header() {
  const [currentUser, setCurrentUser] = useState(null);
  const path = useLocation().pathname;
  const navigate = useNavigate();
  const roleType = JSON.parse(localStorage.getItem("user"))?.roleType;

  // Fetch details based on stored user data and roleType
  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user")
      ? JSON.parse(localStorage.getItem("user"))
      : null;

    if (token && storedUser) {
      const fetchUserDetails = async () => {
        try {
          // Determine API endpoint based on roleType
          const url =
            storedUser.roleType === "Consultant"
              ? `${import.meta.env.VITE_API_BASE_URL}consultants/${
                  storedUser._id
                }`
              : `${import.meta.env.VITE_API_BASE_URL}users`;

          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error("Failed to fetch user details");
          }

          const data = await response.json();
          // If consultant, the API returns data in data.consultant,
          // Otherwise, use the data directly.
          if (storedUser.roleType === "Consultant") {
            setCurrentUser(data.consultant);
          } else {
            setCurrentUser(data);
          }
        } catch (err) {
          console.error("Failed to fetch user details:", err);
        }
      };

      fetchUserDetails();
    }
  }, []);

  // Handle sign-out
  const handleSignout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    navigate("/sign-in");
  };

  return (
    <Navbar className="bg-gray-200 shadow-lg">
      <div className="flex justify-center items-center gap-5">
        <img src={logo} className="h-12 lg:h-14" alt="Company Logo" />
        <h1 className="text-orange-500 font-semibold text-3xl font-serif mt-1">
          Job Wise
        </h1>
      </div>

      <div className="gap-2 md:order-2 my-auto flex">
        {/* Conditionally render user avatar or Sign In button */}
        {currentUser ? (
          <Dropdown
            arrowIcon={false}
            inline
            label={
              <Avatar
                alt="user"
                img={
                  currentUser.profilePicture ||
                  "https://img.freepik.com/free-vector/businessman-character-avatar-isolated_24877-60111.jpg?t=st=1734322473~exp=1734326073~hmac=c93f070022466ff3b68694aa705563a44f6abe86d5765da63ad61d0b2bbc3750&w=740"
                }
                rounded
              />
            }
          >
            <Dropdown.Header>
              {/* Display user's role, name, and email.
                  For consultants, use currentUser.name (as per the response),
                  otherwise use currentUser.fullName if available */}
              <span className="block text-sm font-medium truncate">
                {currentUser.roleType || "Consultant"}
              </span>
              <span className="block text-sm font-medium truncate">
                {currentUser.fullName ? currentUser.fullName : currentUser.name}
              </span>
              <span className="block text-sm font-medium truncate">
                {currentUser.email}
              </span>
            </Dropdown.Header>
            <Dropdown.Item onClick={() => navigate("/dashboard/profile")}>
              My Profile
            </Dropdown.Item>
            <Dropdown.Item onClick={handleSignout}>Sign out</Dropdown.Item>
          </Dropdown>
        ) : (
          <Link to="/sign-in">
            <Button color="red">Sign In</Button>
          </Link>
        )}
        <Navbar.Toggle className="text-blue-600 hover:text-blue-800 focus:ring-blue-300" />
      </div>

      <Navbar.Collapse>
        {roleType === "User" && (
          <>
            <Navbar.Link
              active={path === "/"}
              as={"div"}
              style={{ color: path === "/" ? "#FF5733" : "#000" }}
              className="text-lg"
            >
              <Link to="/">Home</Link>
            </Navbar.Link>
            <Navbar.Link
              active={path === "/about"}
              as={"div"}
              style={{ color: path === "/about" ? "#FF5733" : "#000" }}
              className="text-lg"
            >
              <Link to="/about">About</Link>
            </Navbar.Link>
            <Navbar.Link
              active={path === "/posts"}
              as={"div"}
              style={{ color: path === "/posts" ? "#FF5733" : "#000" }}
              className="text-lg"
            >
              <Link to="/posts">Posts</Link>
            </Navbar.Link>
            <Navbar.Link
              active={path === "/courses"}
              as={"div"}
              style={{ color: path === "/courses" ? "#FF5733" : "#000" }}
              className="text-lg"
            >
              <Link to="/courses">Course</Link>
            </Navbar.Link>
            <Navbar.Link
              active={path === "/jobs"}
              as={"div"}
              style={{ color: path === "/jobs" ? "#FF5733" : "#000" }}
              className="text-lg"
            >
              <Link to="/jobs">Jobs</Link>
            </Navbar.Link>
            <Navbar.Link
              active={path === "/consultants"}
              as={"div"}
              style={{ color: path === "/consultants" ? "#FF5733" : "#000" }}
              className="text-lg"
            >
              <Link to="/consultants">Consultants</Link>
            </Navbar.Link>
          </>
        )}
        {roleType !== "Consultant" && (
          <>
            <Navbar.Link
              active={path === "/friend-list"}
              as={"div"}
              style={{ color: path === "/friend-list" ? "#FF5733" : "#000" }}
              className="text-lg"
            >
              <Link to="/friend-list">Friend List</Link>
            </Navbar.Link>
          </>
        )}
      </Navbar.Collapse>
    </Navbar>
  );
}
