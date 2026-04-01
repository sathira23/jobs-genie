const express = require("express");
const router = express.Router();
const postController = require("../controllers/post.controller");
const authenticateUser = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware"); 

// Create a post
router.post("/", authenticateUser, upload.single("photo"), postController.createPost);

// Get all posts
router.get("/", authenticateUser, postController.getAllPosts);

// Get a single post by id
router.get("/:id", authenticateUser, postController.getPostById);

// Update a post 
router.put("/:id", authenticateUser, upload.single("photo"), postController.updatePost);

// Delete a post 
router.delete("/:id", authenticateUser, postController.deletePost);

module.exports = router;
