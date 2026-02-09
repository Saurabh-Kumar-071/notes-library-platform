const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");//middleware 
const MongoStore = require("connect-mongo");
const authRoutes = require("./routes/auth");
const noteRoutes = require("./routes/note");
const userRoutes = require("./routes/user");
const SESSION_SECRET = "mySecret123";

const app=express();
 //mongoose 
const MONGO_URI="mongodb://localhost:27017/campusHub";
mongoose.connect(MONGO_URI)
.then(()=>console.log("mongoDB connected"))
.catch(err=>console.log(err));


//middleware
app.set("view engine","ejs");
app.use(express.urlencoded({extended:true}));
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));


//session setup
app.use(session({
    secret:SESSION_SECRET,
    resave:false,
    saveUninitialized:false,
    store:MongoStore.create({mongoUrl:MONGO_URI}),
}));

//routes
app.use("/",authRoutes);
app.use("/",noteRoutes);
app.use("/", userRoutes);




app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});