const mongoose = require("mongoose");
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    return conn;
  } catch (err) {
    console.log("ERROR : ", err);
  }
};

module.exports = connectDB;
