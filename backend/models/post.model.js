const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const postSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    photo: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "nanasa",
  }
);

module.exports = mongoose.model("Post", postSchema);
