const userModel = require('../models/user-model');
const departmentModel = require('../models/department-model');
const citizenModel = require('../models/citizen-model')
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { generateToken } = require('../utils/genereteToken')

// Same-origin deployment: Lax is enough. Secure cookies only over HTTPS (production).
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// Never send the password hash back to the browser.
const publicUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};


module.exports.createUser = async (req, res) => {
  const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

  let { firstName, lastName, email, password, role } = req.body;
  try {
    if(isValidEmail(email)){
      
      let user = await userModel.findOne({ email });
      if (user) {
        return res.status(409).json({ message: "User already exists" });
      }

      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password, salt);
      user = await userModel.create({
        firstName,
        lastName,
        email,
        role,
        password: hash,
      });
      const token = generateToken(user);
      res.cookie('token', token, cookieOptions);
      return res.status(201).json({
        message: "User Created",
        user: publicUser(user)
      });
    }
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error: " + error.message });
  }
};

module.exports.loginUser = async (req, res) => {
  let { email, password } = req.body;
  try {
    let user = await userModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const result = await bcrypt.compare(password, user.password);
    if (result) {
      const token = generateToken(user);
      res.cookie('token', token, cookieOptions);
      return res.status(200).json({
        message: "User logged in",
        user: publicUser(user),
        islogin: true,
      });
    } else {
      return res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error: " + error.message });
  }
};

module.exports.logout = async (req, res) => {
  res.clearCookie('token', { ...cookieOptions, maxAge: undefined });
  res.json("logout successfully");
};
