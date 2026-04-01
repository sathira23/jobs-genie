const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const courseSchema = new Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: true,
    },
    courseName: {
      type: String,
      required: [true, "Course name is required"],
    },
    price: {
      type: Number,
      required: [true, "Course price is required"],
    },
    type: {
      type: String,
      required: [true, "Course type is required"],
    },
    description: {
      type: String,
      required: [true, "Course description is required"],
    },
    duration: {
      type: String,
      required: [true, "Course duration is required"],
    },
    timeRange: {
      type: String,
      required: [true, "Course time range is required"],
    },
    enrolledUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
