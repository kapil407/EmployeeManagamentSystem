import mongoose from "mongoose";
import validator from "validator";
// import isEmail from "validator/lib/isEmail";

const userSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      unique: true,
      default: () => `USR-${Date.now()}`,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      default: "",
    },
    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "OTHER"],
    },
    dateOfBirth: {
      type: Date,
      default: Date.now(),
    },
    employmentType: {
      type: String,
      enum: ["FULL_TIME", "PART_TIME", "INTERN", "CONTRACT"],
      default: "FULL_TIME",
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (value) => validator.isEmail(value),
        message: "Please enter a valid email address",
      },
    },

    password: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      default: "",
    },

    profilePicture: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["ADMIN", "MANAGER", "EMPLOYEE"],
      default: "EMPLOYEE",
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    departmentName: {
      type: "String",
      ref: "Department",
    },

    designation: {
      type: String,
      default: "",
    },
    AnnualPackage: {
      type: String,
      default: "",
    },

    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    managerName: {
      type: String,
      default: "",
    },

    joiningDate: {
      type: Date,
    },

    salary: {
      type: Number,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE",
    },
    Bio: {
      type: String,
      default: "",
    },

    refreshTokens: { type: [String], select: false, default: undefined },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
