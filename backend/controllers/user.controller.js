const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cloudinary = require("../config/cloudinary.config");

// Register user
exports.register = async (req, res) => {
  const { fullName, email, password, roleType } = req.body;

  // Check if the email is already taken
  const existingUser = await User.findOne({ email });
  if (existingUser)
    return res.status(400).json({ message: "User already exists" });

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create new user object
  const user = new User({
    fullName,
    email,
    password: hashedPassword,
    roleType,
  });

  try {
    await user.save();

    res.status(201).json({ message: "User created", user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, profileType: user.profileType },
      process.env.JWT_SECRET,
      { expiresIn: "14d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user,
    });
  } catch (error) {
    res.status(500).json({ message: "Error logging in", error: error.message });
  }
};

// Get user details
exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate(
      "friends",
      "-password"
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user); // Send user details along with their friends
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching user details", error: error.message });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, email, password, age, gender } = req.body;
    const updates = {};

    // Update fields if they are provided
    if (fullName) updates.fullName = fullName;
    if (email) updates.email = email;
    if (age) updates.age = age;
    if (gender) updates.gender = gender;

    // Handle profile picture upload to Cloudinary (or locally if required)
    if (req.files && req.files.profilePicture) {
      const profilePicFile = req.files.profilePicture[0];
      // Upload to Cloudinary and set URL (if you prefer Cloudinary for images)
      const uploadResponse = await cloudinary.uploader.upload(
        profilePicFile.path,
        {
          folder: "profile_pictures",
          access_mode: "public",
        }
      );
      updates.profilePicture = uploadResponse.secure_url;
    }

    // Handle resume PDF upload to backend local storage
    if (req.files && req.files.resume) {
      // Instead of uploading to Cloudinary, simply get the resume file path
      const resumeFile = req.files.resume[0];
      // The resume field will store the relative path, for example: "uploads/filename.pdf"
      // Ensure your express app is configured to serve static files from the uploads folder.
      updates.resume = resumeFile.path;
    }

    // If a new password is provided, hash it
    if (password) {
      updates.password = await bcrypt.hash(password, 10);
    }

    // Update the user in the database
    const updatedUser = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      select: "-password",
    });

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error:", error);
    res
      .status(500)
      .json({ message: "Error updating profile", error: error.message });
  }
};

// Get all users (excluding password)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching users", error: error.message });
  }
};

// Delete user profile
exports.deleteProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting user", error: error.message });
  }
};

// Send friend request
exports.sendFriendRequest = async (req, res) => {
  const { friendId } = req.body;

  try {
    const user = await User.findById(req.user.id);
    const friend = await User.findById(friendId);

    if (!friend) {
      return res.status(404).json({ message: "Friend not found" });
    }

    // Ensure user cannot send a request to themselves
    if (user._id.toString() === friendId) {
      return res
        .status(400)
        .json({ message: "You cannot send a friend request to yourself" });
    }

    // Check if the friend already has our user id in their friendRequests array
    if (friend.friendRequests.includes(user._id)) {
      return res.status(400).json({ message: "Friend request already sent" });
    }

    // Add our user id to the target user's friendRequests array
    friend.friendRequests.push(user._id);

    // Save the friend document
    await friend.save();

    res.json({ message: "Friend request sent" });
  } catch (error) {
    console.error("Error sending friend request:", error);
    res
      .status(500)
      .json({ message: "Error sending friend request", error: error.message });
  }
};

// Accept friend request
exports.acceptFriendRequest = async (req, res) => {
  const { friendId } = req.body;
  const user = await User.findById(req.user.id);
  const friend = await User.findById(friendId);

  if (!friend) return res.status(404).json({ message: "Friend not found" });

  user.friends.push(friendId);
  friend.friends.push(user._id);

  user.friendRequests = user.friendRequests.filter(
    (id) => id.toString() !== friendId
  );
  await user.save();
  await friend.save();

  res.json({ message: "Friend request accepted" });
};

// Get friend requests for the authenticated user
exports.getFriendRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the user and populate the friendRequests array with the user details
    const user = await User.findById(userId).populate(
      "friendRequests",
      "-password"
    ); // Exclude password field from results

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Return the list of users who sent the friend request
    res.status(200).json(user.friendRequests); // Send friend requests
  } catch (error) {
    res.status(500).json({
      message: "Error fetching friend requests",
      error: error.message,
    });
  }
};

// Get friends for the authenticated user
exports.getFriends = async (req, res) => {
  try {
    const userId = req.user.id; // The authenticated user's ID

    // Fetch the authenticated user and populate their friends field
    const user = await User.findById(userId).populate(
      "friends",
      "fullName email profilePicture"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Return the friends list
    res.status(200).json(user.friends);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching friends", error: err.message });
  }
};

// Get applied jobs for the user
exports.getAppliedJobs = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the user by userId and populate the appliedJobId field with job details
    const user = await User.findById(userId).populate("appliedjobId");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Send back the applied jobs details
    res.status(200).json({ appliedJobs: user.appliedjobId });
  } catch (error) {
    console.error("Error fetching applied jobs:", error);
    res
      .status(500)
      .json({ message: "Error fetching applied jobs", error: error.message });
  }
};

// Get enrolled courses for the user
exports.getEnrolledCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate("enrolledCourses");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Send back the enrolled courses details
    res.status(200).json({ enrolledCourses: user.enrolledCourses });
  } catch (error) {
    console.error("Error fetching enrolled courses:", error);
    res.status(500).json({
      message: "Error fetching enrolled courses",
      error: error.message,
    });
  }
};
