const express = require("express");
const router = express.Router();
const {
  startInterview,
  submitAnswer,
  getInterviews,
  getInterview,
} = require("../controller/interviewcontroller.js");

const { protect } = require("../middleware/auth.js");

router.use(protect); // login pannavanga mattum

// Routes for Interview
router.post("/start", startInterview);
router.post("/submit", submitAnswer);
router.post("/submit-answer", submitAnswer); // 👈 THIS IS THE FIX FOR 404!
router.post("/", submitAnswer);


router.get("/", getInterviews);
router.get("/:id", getInterview);

module.exports = router;