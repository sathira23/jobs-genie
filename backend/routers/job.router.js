const express = require("express");
const router = express.Router();
const authenticateUser = require("../middleware/authMiddleware");
const jobController = require("../controllers/job.controller");
const upload = require("../middleware/uploadMiddleware"); 

// Route to create a job post
router.post("/create", upload.single("logo"), authenticateUser, jobController.createJob);

// Route to get all jobs
router.get("/", jobController.getAllJobs);

// Route to get jobs posted by the authenticated user
router.get("/user", authenticateUser, jobController.getUserJobs);

// Get specific job details by job ID
router.get("/:jobId", jobController.getJobDetails);

// Route to update a job
router.put("/update/:jobId", authenticateUser, jobController.updateJob);

// Route to delete a job
router.delete("/delete/:jobId", authenticateUser, jobController.deleteJob);

// Route to apply for a job
router.post("/apply/:jobId", authenticateUser, jobController.applyForJob);

// Accept a user for the job
router.put("/:jobId/accept/:userId", authenticateUser, jobController.acceptUserForJob);

// Reject a user for the job
router.put("/:jobId/reject/:userId", authenticateUser, jobController.rejectUserForJob);

// Get applied, accepted, and rejected users for a job
router.get("/:jobId/applicants", authenticateUser, jobController.getJobApplicants);

module.exports = router;
