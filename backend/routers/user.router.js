const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const authenticateUser = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");  

// Register user
router.post("/register", userController.register);

// Login user
router.post("/login", userController.login);

// Get user details 
router.get("/", authenticateUser, userController.getUserDetails);

// Get all users
router.get("/all", userController.getAllUsers);

// Update user profile 
router.put("/update", authenticateUser, upload.fields([{ name: "profilePicture", maxCount: 1 },{ name: "resume", maxCount: 1 }]),userController.updateProfile );

// Delete user profile 
router.delete("/delete", authenticateUser, userController.deleteProfile);

// Send friend request
router.post("/send-friend-request", authenticateUser, userController.sendFriendRequest);

// Accept friend request
router.post("/accept-friend-request", authenticateUser, userController.acceptFriendRequest);

// Get friend requests for the authenticated user
router.get("/friend-requests", authenticateUser, userController.getFriendRequests);

// Get friends for the authenticated user
router.get("/friends", authenticateUser, userController.getFriends);

// Route to get applied jobs
router.get("/appliedJobs", authenticateUser, userController.getAppliedJobs);

// Route to get enrolled courses
router.get("/enrolledCourses", authenticateUser, userController.getEnrolledCourses);

module.exports = router;
