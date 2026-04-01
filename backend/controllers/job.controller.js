const Job = require("../models/job.model");
const User = require("../models/user.model");
const Company = require("../models/company.model");

// Create a new job post
exports.createJob = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (user.roleType !== "Company") {
      return res
        .status(403)
        .json({ message: "Only companies can create job posts." });
    }

    // Get company by user ID
    const company = await Company.findOne({ userId: userId });

    if (!company) {
      return res.status(400).json({ message: "Company details not found." });
    }

    const {
      title,
      experienceYears,
      description,
      requirements,
      category,
      salaryRange,
      jobType,
    } = req.body;

    if (
      !title ||
      !experienceYears ||
      !description ||
      !requirements ||
      !category
    ) {
      return res.status(400).json({ message: "All fields are required." });
    }
    let logoUrl = "";
    if (req.file) {
      try {
        const uploadResponse = await cloudinary.uploader.upload(req.file.path, {
          folder: "job_logos",
        });
        logoUrl = uploadResponse.secure_url;
      } catch (uploadError) {
        return res.status(500).json({
          message: "Error uploading logo to Cloudinary",
          error: uploadError.message,
        });
      }
    }

    const newJob = new Job({
      companyId: company._id,
      email: user.email,
      title,
      experienceYears,
      description,
      requirements,
      category,
      salaryRange,
      jobType,
    });

    await newJob.save();

    res
      .status(201)
      .json({ message: "Job post created successfully", job: newJob });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error creating job post", error: error.message });
  }
};

// Get all jobs
exports.getAllJobs = async (req, res) => {
  try {
    const {
      title,
      category,
      jobType,
      salaryRange,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    if (title) query.title = { $regex: title, $options: "i" };
    if (category) query.category = category;
    if (jobType) query.jobType = jobType;
    if (salaryRange) query.salaryRange = { $gte: salaryRange };

    const skip = (page - 1) * limit;

    const jobs = await Job.find(query)
      .skip(skip)
      .limit(Number(limit))
      .populate("companyId", "companyName location logo phone");

    const totalJobs = await Job.countDocuments(query);

    res.status(200).json({
      jobs,
      totalJobs,
      totalPages: Math.ceil(totalJobs / limit),
      currentPage: Number(page),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error fetching jobs",
      error: error.message,
    });
  }
};

// Get jobs posted by a specific user
exports.getUserJobs = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the company associated with the logged-in user
    const company = await Company.findOne({ userId });

    if (!company) {
      return res.status(404).json({ message: "Company not found." });
    }

    // Find jobs created by this company
    const jobs = await Job.find({ companyId: company._id }).populate(
      "companyId",
      "companyName location logo phone"
    );

    res.status(200).json(jobs);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error fetching user jobs",
      error: error.message,
    });
  }
};

// Get specific job details by job ID
exports.getJobDetails = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId)
      .populate("companyId", "companyName location logo phone")
      .populate("appliedUsers", "fullName email")
      .populate("acceptedUsers", "fullName email")
      .populate("rejectedUsers", "fullName email");

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.status(200).json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error retrieving job details",
      error: error.message,
    });
  }
};

// Update a job
exports.updateJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ message: "Job not found." });
    }

    // Update the job with the provided data
    const updatedJob = await Job.findByIdAndUpdate(jobId, req.body, {
      new: true,
    });

    res
      .status(200)
      .json({ message: "Job updated successfully", job: updatedJob });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error updating job", error: error.message });
  }
};

// Delete a job (only the user who posted the job can delete it)
exports.deleteJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ message: "Job not found." });
    }

    // Delete the job from the Job collection
    await Job.findByIdAndDelete(jobId);

    // Update all users that have this job in their appliedjobId array,
    // and remove the jobId using $pull
    await User.updateMany(
      { appliedjobId: jobId },
      { $pull: { appliedjobId: jobId } }
    );

    res.status(200).json({ message: "Job deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error deleting job",
      error: error.message,
    });
  }
};

// Apply for a job
exports.applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    // Find the job by its ID
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Find the user by their ID
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if the user has already applied for the job
    if (job.appliedUsers.includes(userId)) {
      return res
        .status(400)
        .json({ message: "You have already applied for this job" });
    }

    // Add job ID to the user's appliedjobId array
    user.appliedjobId.push(jobId);
    // Add user ID to the job's appliedUsers array
    job.appliedUsers.push(userId);

    // Save the user and job with the updated applied data
    await user.save();
    await job.save();

    res.status(200).json({ message: "Job application successful" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error applying for the job", error: error.message });
  }
};

// Accept a user for the job
exports.acceptUserForJob = async (req, res) => {
  const { jobId, userId } = req.params;
  try {
    // Find the job post
    const job = await Job.findById(jobId);

    // Check if the job exists
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if the user is already in appliedUsers
    if (!job.appliedUsers.includes(userId)) {
      return res
        .status(400)
        .json({ message: "User hasn't applied for this job" });
    }

    // Remove the user from appliedUsers
    job.appliedUsers = job.appliedUsers.filter(
      (id) => id.toString() !== userId
    );

    // Add the user to acceptedUsers
    job.acceptedUsers.push(userId);

    // Save the job post
    await job.save();

    res.status(200).json({ message: "User accepted for the job" });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error accepting user for the job",
      error: error.message,
    });
  }
};

// Reject a user for the job
exports.rejectUserForJob = async (req, res) => {
  const { jobId, userId } = req.params;
  try {
    // Find the job post
    const job = await Job.findById(jobId);

    // Check if the job exists
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if the user is already in appliedUsers
    if (!job.appliedUsers.includes(userId)) {
      return res
        .status(400)
        .json({ message: "User hasn't applied for this job" });
    }

    // Remove the user from appliedUsers
    job.appliedUsers = job.appliedUsers.filter(
      (id) => id.toString() !== userId
    );

    // Add the user to rejectedUsers
    job.rejectedUsers.push(userId);

    // Save the job post
    await job.save();

    res.status(200).json({ message: "User rejected for the job" });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error rejecting user for the job",
      error: error.message,
    });
  }
};

// Get job applicants
exports.getJobApplicants = async (req, res) => {
  const { jobId } = req.params;
  try {
    // Find the job post
    const job = await Job.findById(jobId)
      .populate("appliedUsers", "fullName email gender age resume")
      .populate("acceptedUsers", "fullName email gender age resume")
      .populate("rejectedUsers", "fullName email gender age resume");

    // Check if the job exists
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.status(200).json({
      appliedUsers: job.appliedUsers,
      acceptedUsers: job.acceptedUsers,
      rejectedUsers: job.rejectedUsers,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching applicants", error: error.message });
  }
};
