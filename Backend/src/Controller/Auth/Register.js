import User from "../../Models/User.js";
import bcrypt from "bcrypt";
import validator from 'validator'
export const registerController = async (req, res) => {
  try {
    const { name,lastName, email, password } = req.body;
      if (!validator.isEmail(email)) {
          return res.status(400).json({
            success: false,
            message: "Invalid email format",
          });
        }
    if (!name || !email || !password ||!lastName) {
      return res.status(500).json({ message: "all fields are required " });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      lastName
    });
    await newUser.save();
    const user = newUser.toObject();
    delete user.password;
    return res
      .status(200)
      .json({ message: "register successful", user, success: true, succes: true });
  } catch (error) {
    console.error("Registration failed", error.name);
    return res.status(500).json({ message: "Registration failed", success: false });
  }
};
