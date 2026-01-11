const express = require("express")
const QuizController = require("../controllers/QuizController")
const { verifyToken } = require("../middleware/auth")

const router = express.Router()

router.get("/:id", QuizController.getQuizById)
router.post("/:id/start", verifyToken, QuizController.startQuiz)
router.post("/attempt/:attemptId/answer", verifyToken, QuizController.submitAnswer)
router.post("/attempt/:attemptId/complete", verifyToken, QuizController.completeQuiz)

module.exports = router
