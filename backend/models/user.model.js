const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    profilePicture: {
      type: String,
      default:
        "https://img.freepik.com/free-photo/positive-redhead-teenager-girl-technology-user-holds-mobile-phone-sends-text-messages-looks-aside-gladfully-wears-blue-hat-jumper-looks-thoughtfully-aside-breaks-through-blue-paper-hole_273609-46493.jpg?t=st=1743580299~exp=1743583899~hmac=80ecee057ce56a71023210eae4d5683f687cf675c43035ebff12f3819efcad50&w=996",
    },
    roleType: {
      type: String,
      enum: ["Admin", "User", "Consultant", "Company", "Institution"],
      default: "User",
    },
    age: {
      type: Number,
    },
    gender: {
      type: String,
    },
    resume: {
      type: String,
      default: "",
    },
    friendRequests: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    friends: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    appliedjobId: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
      },
    ],
    enrolledCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
