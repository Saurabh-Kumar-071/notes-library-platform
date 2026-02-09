const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  profilePic:{
    type:String,
    default: "https://avatars.githubusercontent.com/u/1?v=4" 
  }
});

module.exports = mongoose.model("User", userSchema);