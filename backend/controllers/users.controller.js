import { User } from "../models/users.model.js";
import { Meeting } from "../models/meeting.model.js";
import httpStatus from "http-status";
import crypto from "crypto";
import bcrypt, { hash } from "bcrypt";

const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Username and password are required !" });
  }

  try {
    const user = await User.findOne({ username });

    if (!user) {
      return res
        .status(httpStatus.NOT_FOUND)
        .json({ message: "User not found !" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Invalid password !" });
    }

    if (isPasswordValid) {
      let token = crypto.randomBytes(20).toString("hex"); // Generate a random token for the user and convert it to a hexadecimal string
      user.token = token; // Store the generated token in the user's document in the database and localstorage on the client side for future authentication and authorization purposes
      await user.save(); // Save the updated user document to the database

      res.status(httpStatus.OK).json({token: token, message: "Login successful !" });
    }
  } catch {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Something went wrong during login !" });
  }
};

const register = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res
        .status(httpStatus.FOUND)
        .json({ message: "User already exists !" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username: username,
      email,
      password: hashedPassword,
    });

    await newUser.save();
    res
      .status(httpStatus.CREATED)
      .json({ message: "User registered successfully !" });
    } catch (error) {
      console.error("Error during registration:", error);
      return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Something went wrong during registration !" });
    }
};

const getUserHistory = async (req, res) => {
  const { token } = req.query;

  if(!token) {
    return res.status(httpStatus.BAD_REQUEST).json({ message: "Credentials are required !" });
  }

    try {
  const user = await User.findOne({ token: token });
  if (!user) {
    return res.status(httpStatus.NOT_FOUND).json({ message: "User not found !" });
  }
  const meetings = await Meeting.find({ userId: user.username });
  res.status(httpStatus.OK).json({ meetings: meetings });
} catch (error) {
        return res
            .status(httpStatus.INTERNAL_SERVER_ERROR)
            .json({ message: "Something went wrong while fetching activity !" });
    }
};


const addToHistory = async (req, res) => {
  const {token, meeting_code, meeting_name, duration} = req.body;
  console.log("Body received:", req.body);
  if(!token || !meeting_code) {
    return res.status(httpStatus.BAD_REQUEST).json({ message: "Credentials are required !" });
  }
  
  try {
    const user = await User.findOne({ token: token });
    if (!user) {
      return res.status(httpStatus.NOT_FOUND).json({ message: "User not found !" });
    }
    const durationInSeconds = Math.max(
            0,
            Math.floor(Number(duration) || 0)
        );
    await Meeting.updateOne(

    {
        userId: user.username,
        meetingCode: meeting_code
    },
    {
        $set: {
            meetingName: meeting_name,
            duration: durationInSeconds
        },
        $setOnInsert: {
            date: new Date()
        }
    },
    { upsert: true }
);

    // const newMeeting = new Meeting({
    //   userId: user.username,
    //   meetingCode: meeting_code,
    // });
    // await newMeeting.save();
    res.status(httpStatus.OK).json({ message: "Meeting added successfully !" });
  } catch (error) {
  console.error("addToHistory error:", error);
  return res
    .status(httpStatus.INTERNAL_SERVER_ERROR)
    .json({ message: "Something went wrong while adding meeting !" });
}};
//generate meeting room 
const createMeeting = async (req, res) => {
  const { token } = req.body;
  try {
    const user = token && (await User.findOne({ token }));
    if (!user) {
      return res.status(httpStatus.UNAUTHORIZED).json({ message: "Please log in again !" });
    }

    const meetingCode = crypto.randomBytes(4).toString("hex");
    return res.status(httpStatus.CREATED).json({ meetingCode });
  } catch (error) {
    console.error("createMeeting error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Could not create meeting !" });
  }
};

export { login, register, getUserHistory, addToHistory, createMeeting };