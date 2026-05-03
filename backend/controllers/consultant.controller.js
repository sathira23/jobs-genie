const Consultant = require("../models/consultant.model");
const User = require("../models/user.model");
const cloudinary = require("cloudinary").v2;
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Register a Consultant from the public sign-up page
exports.registerConsultant = async (req, res) => {
  try {
    const { fullName, name, email, password } = req.body;

    if (!email || !password || (!fullName && !name)) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const existingConsultant = await Consultant.findOne({ email });
    if (existingConsultant) {
      return res.status(400).json({ message: "A consultant with that email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const consultant = new Consultant({
      name: name || fullName,
      email,
      password: hashedPassword,
    });

    await consultant.save();

    res.status(201).json({
      message: "Consultant created",
      consultant,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "A consultant with that email already exists.",
        error: error.message,
      });
    }
    console.error(error);
    res.status(500).json({
      message: "Error creating consultant",
      error: error.message,
    });
  }
};

// Create a Consultant (Admin Only)
exports.createConsultant = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      specialization,
      bio,
      fee,
      availability,
      password,
    } = req.body;

    if (!password) {
      return res.status(400).json({ message: "Password is required." });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Default profilePicture from req.body
    let profilePicture = req.body.profilePicture;

    // Check if a file is provided for profile picture and upload it to Cloudinary
    if (req.file) {
      const uploadResponse = await cloudinary.uploader.upload(req.file.path, {
        folder: "profile_pictures",
      });
      profilePicture = uploadResponse.secure_url;
    }

    const newConsultant = new Consultant({
      name,
      email,
      phone,
      specialization,
      bio,
      profilePicture,
      fee,
      availability,
      password: hashedPassword,
    });

    await newConsultant.save();

    res.status(201).json({
      message: "Consultant created successfully",
      consultant: newConsultant,
    });
  } catch (error) {
    // Handle duplicate key error (e.g., duplicate email)
    if (error.code === 11000) {
      return res.status(400).json({
        message: "A consultant with that email already exists.",
        error: error.message,
      });
    }
    console.error(error);
    res.status(500).json({
      message: "Error creating consultant",
      error: error.message,
    });
  }
};

// Consultant Login
exports.consultantLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find consultant by email
    let consultant = await Consultant.findOne({ email });
    if (!consultant) {
      const user = await User.findOne({ email });
      if (!user || user.roleType !== "Consultant") {
        return res.status(400).json({ message: "Invalid email or password" });
      }

      const isUserPasswordValid = await bcrypt.compare(password, user.password);
      if (!isUserPasswordValid) {
        return res.status(400).json({ message: "Invalid email or password" });
      }

      consultant = await Consultant.create({
        name: user.fullName,
        email: user.email,
        profilePicture: user.profilePicture || "",
        password: user.password,
      });
    }

    // Compare provided password with hashed password
    const isMatch = await bcrypt.compare(password, consultant.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Generate JWT token with roleType as "Consultant"
    const token = jwt.sign(
      { id: consultant._id, roleType: "Consultant" },
      process.env.JWT_SECRET,
      { expiresIn: "14d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      consultant,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error logging in",
      error: error.message,
    });
  }
};

// Get all Consultants
exports.getConsultants = async (req, res) => {
  try {
    const consultants = await Consultant.find();
    res.status(200).json({ consultants });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching consultants", error: error.message });
  }
};

// Get logged-in Consultant profile
exports.getMyConsultantProfile = async (req, res) => {
  try {
    let consultant = await Consultant.findById(req.user.id);

    if (!consultant) {
      const user = await User.findById(req.user.id);
      if (!user || user.roleType !== "Consultant") {
        return res.status(404).json({ message: "Consultant not found" });
      }

      consultant = await Consultant.findOne({ email: user.email });
      if (!consultant) {
        consultant = await Consultant.create({
          name: user.fullName,
          email: user.email,
          profilePicture: user.profilePicture || "",
          password: user.password,
        });
      }
    }

    res.status(200).json({ consultant });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching consultant", error: error.message });
  }
};

// Get Consultant by ID
exports.getConsultantById = async (req, res) => {
  try {
    const consultant = await Consultant.findById(req.params.id);
    if (!consultant) {
      return res.status(404).json({ message: "Consultant not found" });
    }
    res.status(200).json({ consultant });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching consultant", error: error.message });
  }
};

// Update Consultant
exports.updateConsultant = async (req, res) => {
  try {
    let updateData = { ...req.body };

    // process it and update the profilePicture field
    if (req.file) {
      const uploadResponse = await cloudinary.uploader.upload(req.file.path, {
        folder: "profile_pictures",
      });
      updateData.profilePicture = uploadResponse.secure_url;
    }

    const updatedConsultant = await Consultant.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updatedConsultant) {
      return res.status(404).json({ message: "Consultant not found" });
    }

    res.status(200).json({
      message: "Consultant updated successfully",
      consultant: updatedConsultant,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error updating consultant", error: error.message });
  }
};

// Delete Consultant
exports.deleteConsultant = async (req, res) => {
  try {
    const consultant = await Consultant.findById(req.params.id);
    if (!consultant) {
      return res.status(404).json({ message: "Consultant not found" });
    }
    await consultant.deleteOne();
    res.status(200).json({ message: "Consultant deleted successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error deleting consultant", error: error.message });
  }
};
