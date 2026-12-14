import User from "../../Models/User.js";

const ChangeEmailController = async (req, res) => {
  try {
    const user = req.user;
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
        success: false,
      });
    }

    const existingUser = await User.findOne({ email });

    if (
      existingUser &&
      existingUser._id.toString() !== req.user._id.toString()
    ) {
      return res.status(200).json({
        message: "Email already exists",
        success: true,
      });
    }

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    user.email = email;

    await user.save();

    return res.status(200).json({
      message: "Email Updated",
      user,
      success: true,
    });
  } catch (error) {
    console.log("Email update error:", error);

    return res.status(500).json({
      message: "Error in email change controller",
      error: error.message,
      success: false,
    });
  }
};

export default ChangeEmailController;
