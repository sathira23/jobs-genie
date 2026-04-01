const express = require("express");
const router = express.Router();
const courseController = require("../controllers/course.controller");
const authenticateUser = require("../middleware/authMiddleware");

// Course routes
router.post("/create", authenticateUser, courseController.createCourse);

// Get a single course by courseId
router.get("/:courseId", authenticateUser, courseController.getSingleCourse);

// Get all courses with optional filtering and pagination
router.get("/", courseController.getAllCourses);

// Get all courses for an institution
router.get("/:institutionId/courses", authenticateUser, courseController.getCoursesByInstitution);

// Update a course
router.put("/update/:courseId", authenticateUser, courseController.updateCourse);

// Delete the courses
router.delete("/delete/:courseId", authenticateUser, courseController.deleteCourse);

// Enroll a user in a course
router.put("/enroll/:courseId", authenticateUser, courseController.enrollInCourse);

// Get all enrolled users for a course
router.get("/:courseId/enrolledusers", authenticateUser, courseController.getEnrolledUsers);

module.exports = router;
