const Institution = require("../models/institution.model");
const cloudinary = require("../config/cloudinary.config");

// Create a new institution with logo upload
exports.createInstitution = async (req, res) => {
  try {
    const userId = req.user.id;
    const { institutionName, startDate, location, mobile, email } = req.body;

    let logoUrl = "";
    if (req.file) {
      const uploadResponse = await cloudinary.uploader.upload(req.file.path, {
        folder: "institution_logos",
      });
      logoUrl = uploadResponse.secure_url;
    }

    const institution = new Institution({
      userId,
      institutionName,
      startDate,
      location,
      mobile,
      email,
      logo: logoUrl || undefined,
    });

    await institution.save();
    res
      .status(201)
      .json({ message: "Institution created successfully", institution });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error creating institution", error: error.message });
  }
};

// Get institution details by user ID
exports.getInstitutionByUser = async (req, res) => {
  try {
    const institution = await Institution.findOne({
      userId: req.user.id,
    }).exec();
    if (!institution) {
      return res.status(404).json({ message: "Institution not found" });
    }
    res.status(200).json({ institution });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching institution", error: error.message });
  }
};

// Update institution details including logo
exports.updateInstitution = async (req, res) => {
  try {
    const userId = req.user.id;
    const { institutionName, startDate, location, mobile, email } = req.body;

    let logoUrl = undefined;
    if (req.file) {
      const uploadResponse = await cloudinary.uploader.upload(req.file.path, {
        folder: "institution_logos",
      });
      logoUrl = uploadResponse.secure_url;
    }

    // Build the update object
    const updateFields = {
      institutionName,
      startDate,
      location,
      mobile,
      email,
    };
    if (logoUrl) {
      updateFields.logo = logoUrl;
    }

    const institution = await Institution.findOneAndUpdate(
      { userId },
      updateFields,
      { new: true }
    );

    if (!institution) {
      return res.status(404).json({ message: "Institution not found" });
    }

    res
      .status(200)
      .json({ message: "Institution updated successfully", institution });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error updating institution", error: error.message });
  }
};

// Get all institutions
exports.getAllInstitutions = async (req, res) => {
  try {
    const institutions = await Institution.find().exec();
    res.status(200).json({ institutions });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching institutions", error: error.message });
  }
};
