const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/user");

const router = express.Router();

// //home page
// router.get("/",(req,res)=>{
//     res.render("home",{
//         user:req.session.user
//     });
// });

//register page
router.get("/register",(req,res)=>{
    res.render("partials/register");
});

router.post("/register",async(req,res)=>{
    const {name,email,password} =req.body;
    const hash =await bcrypt.hash(password,10);
    try{
        const user =await User.create({name,email,password:hash});
        req.session.user=user;
        res.redirect("/");
    }catch(err){
        res.send("user alreaddy exits or error occurred");
    }
});

//login page

router.get("/login",(req,res)=>{
   res.render("partials/login");
});

router.post("/login",async(req,res)=>{
    const {email,password}=req.body;
    const user=await User.findOne({email});
    if(!user) return res.send("user not found");

    const match=await bcrypt.compare(password,user.password);
    if(!match) return res.send("wrong password");
    req.session.user=user;
    res.redirect("/");
});


//logout 
router.get("/logout",(req,res)=>{
    req.session.destroy();
    res.redirect("/");
});

module.exports=router;