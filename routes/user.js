const express= require("express");
const router = express.Router();
const User = require("../models/user");
const Note = require("../models/note");
const { isLoggedIn } = require("../middleware/auth");

router.get("/user/:id", async (req, res) => {
  const profileId = req.params.id;

  try {
    const profileUser = await User.findById(profileId);
    const notes = await Note.find({ uploadedBy: profileId });

    if (!profileUser) return res.status(404).send("User not found");

    res.render("profile", {
      profileUser,                  // 👤 Profile being viewed
      notes,
      user: req.session.user ||null     // ✅ Logged-in user
    });
  } catch (err) {
    res.status(500).send("Error loading profile");
  }
});

//dashboard
router.get("/dashboard", isLoggedIn, async (req, res) => {
  const userId = req.session.user._id;

  try {
    const notes = await Note.find({ uploadedBy: userId }).sort({ createdAt: -1 });

    const totalNotes = notes.length;
    const totalLikes = notes.reduce((sum, n) => sum + n.likes.length, 0);
    const totalRatings = notes.reduce((sum, n) => sum + n.ratings.length, 0);
    const avgRating = totalRatings
      ? (
          notes.reduce((sum, n) => {
            const ratingSum = n.ratings.reduce((rSum, r) => rSum + r.stars, 0);
            return sum + ratingSum;
          }, 0) / totalRatings
        ).toFixed(1)
      : 0;

    res.render("dashboard", {
      user: req.session.user,
      notes,
      stats: {
        totalNotes,
        totalLikes,
        avgRating,
      },
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).send("Error loading dashboard");
  }
});



module.exports = router;
