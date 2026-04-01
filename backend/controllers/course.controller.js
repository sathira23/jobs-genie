const Course = require("../models/course.model");
const Institution = require("../models/institution.model");
const User = require("../models/user.model");

// Create a new course
exports.createCourse = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the latest institution for the logged-in user, sorted by creation date
    const institution = await Institution.findOne({ userId }).sort({
      createdAt: -1,
    });

    if (!institution) {
      return res.status(404).json({ message: "Institution not found" });
    }
    const { courseName, price, type, description, duration, timeRange } =
      req.body;

    // Initialize courses if it's undefined in the institution model
    institution.courses = institution.courses || [];

    const course = new Course({
      institutionId: institution._id,
      courseName,
      price,
      type,
      description,
      duration,
      timeRange,
    });

    await course.save();

    // Push the newly created course into the institution's courses array
    institution.courses.push(course._id);

    await institution.save();

    res.status(201).json({ message: "Course created successfully", course });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error creating course", error: error.message });
  }
};

// Get all courses with filtering and pagination
exports.getAllCourses = async (req, res) => {
  try {
    const {
      title,
      category,
      duration,
      priceRange,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    // Apply filters based on query parameters
    if (title) query.courseName = { $regex: title, $options: "i" };
    if (category) query.category = category;
    if (duration) query.duration = duration;
    if (priceRange) query.price = { $gte: priceRange };

    // Fetch courses with populated institution data and pagination
    const courses = await Course.find(query)
      .populate("institutionId", "institutionName location email mobile logo")
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const totalCourses = await Course.countDocuments(query);

    res.status(200).json({
      courses,
      totalPages: Math.ceil(totalCourses / limit),
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching courses", error: error.message });
  }
};

// Get single course details by courseId
exports.getSingleCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId).populate("institutionId");

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json({ course });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching course", error: error.message });
  }
};

// Get all courses for an institution
exports.getCoursesByInstitution = async (req, res) => {
  try {
    const userId = req.user.id;

    const institution = await Institution.findOne({ userId });

    if (!institution) {
      return res.status(404).json({ message: "Institution not found" });
    }
    const courses = await Course.find({
      institutionId: institution._id,
    }).populate("institutionId", "institutionName location email mobile logo");

    res.status(200).json({ courses });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching courses", error: error.message });
  }
};

// Delete the institution and its courses
exports.deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId;

    // Find the course by its ID
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Delete the specific course
    await course.deleteOne();

    // Update all users that have this course in their enrolledCourses array,
    // and remove the course ID using $pull
    await User.updateMany(
      { enrolledCourses: courseId },
      { $pull: { enrolledCourses: courseId } }
    );

    res.status(200).json({
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error deleting the course",
      error: error.message,
    });
  }
};

// Update course details
exports.updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { courseName, price, type, description, duration, timeRange } =
      req.body;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Update the course details
    course.courseName = courseName || course.courseName;
    course.price = price || course.price;
    course.type = type || course.type;
    course.description = description || course.description;
    course.duration = duration || course.duration;
    course.timeRange = timeRange || course.timeRange;

    await course.save();
    res.status(200).json({ message: "Course updated successfully", course });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error updating course", error: error.message });
  }
};

// Enroll a user in a course
exports.enrollInCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const userId = req.user.id;

    // Find the course by its ID
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Check if user is already enrolled by comparing IDs as strings
    if (course.enrolledUsers.includes(userId)) {
      // User is already enrolled - perform unenrollment

      // Remove userId from course.enrolledUsers array
      course.enrolledUsers = course.enrolledUsers.filter(
        (id) => id.toString() !== userId.toString()
      );
      await course.save();

      // Also remove the courseId from the user's enrolledCourses array
      const user = await User.findById(userId);
      user.enrolledCourses = user.enrolledCourses.filter(
        (id) => id.toString() !== courseId.toString()
      );
      await user.save();

      return res
        .status(200)
        .json({ message: "User successfully unenrolled from course", course });
    }

    // Add the user's ID to the course's enrolledUsers array
    course.enrolledUsers.push(userId);
    await course.save();

    const user = await User.findById(userId);
    user.enrolledCourses.push(courseId);
    await user.save();

    res.status(200).json({ message: "User successfully enrolled", course });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error updating course enrollment",
      error: error.message,
    });
  }
};

// Get all enrolled users for a course
exports.getEnrolledUsers = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const course = await Course.findById(courseId).populate("enrolledUsers");

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json({ enrolledUsers: course.enrolledUsers });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching enrolled users", error: error.message });
  }
};
