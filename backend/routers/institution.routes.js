const express = require("express");
const router = express.Router();
const institutionController = require("../controllers/institution.controller");
const authenticateUser = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Create institution
router.post("/create", authenticateUser, upload.single("logo"), institutionController.createInstitution);

// Update institution
router.put("/update", authenticateUser, upload.single("logo"), institutionController.updateInstitution);

// Get institution by user
router.get("/institution", authenticateUser, institutionController.getInstitutionByUser);

// Get all institution
router.get("/", authenticateUser, institutionController.getAllInstitutions);

module.exports = router;
