const express = require("express");
const router = express.Router();
const authenticateUser = require("../middleware/authMiddleware");
const consultantController = require("../controllers/consultant.controller");
const upload = require("../middleware/uploadMiddleware"); 

// Consultant CRUD operations (Admin operations)
router.post("/", upload.single("profilePicture"), authenticateUser, consultantController.createConsultant);

// Consultant registration from sign-up
router.post("/register", consultantController.registerConsultant);

// Consultant login
router.post("/login", consultantController.consultantLogin);

// Get all consultants
router.get("/", authenticateUser, consultantController.getConsultants);

// Get logged-in consultant profile
router.get("/me", authenticateUser, consultantController.getMyConsultantProfile);

// Get a consultant by ID
router.get("/:id", authenticateUser, consultantController.getConsultantById);

// Update consultant details
router.put("/:id", upload.single("profilePicture"), authenticateUser, consultantController.updateConsultant);

// Delete a consultant
router.delete("/:id", authenticateUser, consultantController.deleteConsultant);

module.exports = router;
