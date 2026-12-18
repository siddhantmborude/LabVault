import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const promoteAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = process.argv[2];

    if (!email) {
      throw new Error("Please provide a user email.");
    }

    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { role: "Admin" },
      { new: true }
    );

    if (!user) {
      throw new Error("User not found.");
    }

    console.log(`${user.email} promoted to Admin successfully.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

promoteAdmin();