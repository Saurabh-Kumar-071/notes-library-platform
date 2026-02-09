const express = require("express");
const multer = require("multer");
const path = require("path");
const Note = require("../models/note");

const router = express.Router();

/* ================= MULTER SETUP ================= */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

/* ================= AUTH MIDDLEWARE ================= */

function isLoggedIn(req, res, next) {
  if (req.session.user) return next();
  res.redirect("/login");
}

/* ================= UPLOAD ================= */

// GET upload page
router.get("/upload", isLoggedIn, (req, res) => {
  res.render("upload", { user: req.session.user });
});

// POST upload note
router.post("/upload", isLoggedIn, upload.single("pdf"), async (req, res) => {
  try {
    const { title, subject, description } = req.body;
    const filePath = req.file.path.replace(/\\/g, "/");

    await Note.create({
      title,
      subject,
      description,
      filePath,
      uploadedBy: req.session.user._id
    });

    res.redirect("/notes");
  } catch (err) {
    console.error("Upload error:", err);
    res.redirect("back");
  }
});

/* ================= LIST NOTES ================= */

router.get("/notes", async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: "i" } },
          { subject: { $regex: search, $options: "i" } }
        ]
      };
    }

    const notes = await Note.find(query)
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 });

    res.render("notes", {
      notes,
      user: req.session.user || null,
      search
    });
  } catch (err) {
    console.error("Fetch notes error:", err);
    res.status(500).send("Server error");
  }
});

/* ================= LIKE ================= */

router.post("/notes/:id/like", isLoggedIn, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    const userId = req.session.user._id;

    if (note.likes.includes(userId)) {
      note.likes.pull(userId);
    } else {
      note.likes.push(userId);
    }

    await note.save();
    res.redirect("/notes");
  } catch (err) {
    console.error("Like error:", err);
    res.redirect("back");
  }
});

/* ================= RATE ================= */

router.post("/notes/:id/rate", isLoggedIn, async (req, res) => {
  try {
    const { stars } = req.body;
    const userId = req.session.user._id;

    const note = await Note.findById(req.params.id);
    const existingRating = note.ratings.find(r =>
      r.user.equals(userId)
    );

    if (existingRating) {
      existingRating.stars = stars;
    } else {
      note.ratings.push({ user: userId, stars });
    }

    await note.save();
    res.redirect("/notes");
  } catch (err) {
    console.error("Rating error:", err);
    res.redirect("back");
  }
});

/* ================= DELETE ================= */

router.post("/notes/:id/delete", isLoggedIn, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) return res.redirect("back");

    // only owner can delete
    if (note.uploadedBy.toString() !== req.session.user._id.toString()) {
      return res.redirect("back");
    }

    await Note.findByIdAndDelete(req.params.id);
    res.redirect("/notes");
  } catch (err) {
    console.error("Delete error:", err);
    res.redirect("back");
  }
});

/* ================= DOWNLOAD ================= */

router.get("/notes/:id/download", isLoggedIn, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) return res.redirect("back");

    const filePath = path.join(__dirname, "..", note.filePath);
    res.download(filePath);
  } catch (err) {
    console.error("Download error:", err);
    res.redirect("back");
  }
});

/* ================= HOME ================= */

router.get("/", async (req, res) => {
  try {
    const recentNotes = await Note.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("uploadedBy", "name");

    res.render("home", {
      user: req.session.user || null,
      recentNotes
    });
  } catch (err) {
    console.error("Home error:", err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
