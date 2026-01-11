import express from "express"
import { pool } from "../server.js"
import { verifyToken } from "../middleware/auth.js"
import { io } from "../server.js"

const router = express.Router()

// Get quiz by ID
router.get("/:id", async (req, res) => {
  try {
    const connection = await pool.getConnection()

    // Get quiz
    const [quizzes] = await connection.query("SELECT * FROM quizzes WHERE id = ?", [req.params.id])

    if (quizzes.length === 0) {
      await connection.release()
      return res.status(404).json({ error: "Quiz not found" })
    }

    // Get questions
    const [questions] = await connection.query("SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sequence", [
      req.params.id,
    ])

    // Get choices for each question
    for (const question of questions) {
      const [choices] = await connection.query(
        "SELECT id, choice_text, sequence FROM quiz_choices WHERE question_id = ? ORDER BY sequence",
        [question.id],
      )
      question.choices = choices
    }

    quizzes[0].questions = questions
    await connection.release()

    res.json(quizzes[0])
  } catch (error) {
    console.error("Get quiz error:", error)
    res.status(500).json({ error: "Failed to get quiz" })
  }
})

// Start quiz attempt
router.post("/:id/start", verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection()

    const [result] = await connection.query("INSERT INTO quiz_attempts (user_id, quiz_id) VALUES (?, ?)", [
      req.userId,
      req.params.id,
    ])

    await connection.release()

    res.status(201).json({ attemptId: result.insertId, message: "Quiz started" })
  } catch (error) {
    console.error("Start quiz error:", error)
    res.status(500).json({ error: "Failed to start quiz" })
  }
})

// Submit quiz answer
router.post("/attempt/:attemptId/answer", verifyToken, async (req, res) => {
  try {
    const { questionId, userAnswer, choiceId } = req.body

    const connection = await pool.getConnection()

    // Check if answer is correct
    const [choices] = await connection.query("SELECT is_correct FROM quiz_choices WHERE id = ?", [choiceId])

    const isCorrect = choices.length > 0 ? choices[0].is_correct : false
    const pointsEarned = isCorrect ? 1 : 0

    // Save answer
    const [result] = await connection.query(
      "INSERT INTO quiz_answers (attempt_id, question_id, user_answer, is_correct, points_earned) VALUES (?, ?, ?, ?, ?)",
      [req.params.attemptId, questionId, userAnswer, isCorrect, pointsEarned],
    )

    // Emit to socket for realtime update
    io.to(`quiz-attempt-${req.params.attemptId}`).emit("answer-recorded", {
      questionId,
      isCorrect,
    })

    await connection.release()

    res.json({ isCorrect, pointsEarned })
  } catch (error) {
    console.error("Submit answer error:", error)
    res.status(500).json({ error: "Failed to submit answer" })
  }
})

// Complete quiz attempt
router.post("/attempt/:attemptId/complete", verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection()

    // Calculate score
    const [answers] = await connection.query(
      "SELECT SUM(points_earned) as total_points FROM quiz_answers WHERE attempt_id = ?",
      [req.params.attemptId],
    )

    const [questions] = await connection.query(
      "SELECT COUNT(DISTINCT question_id) as total FROM quiz_answers WHERE attempt_id = ?",
      [req.params.attemptId],
    )

    const score = questions[0].total > 0 ? (answers[0].total_points / questions[0].total) * 100 : 0

    // Get passing score
    const [attempt] = await connection.query("SELECT qa.quiz_id FROM quiz_attempts qa WHERE qa.id = ?", [
      req.params.attemptId,
    ])

    const [quiz] = await connection.query("SELECT passing_score FROM quizzes WHERE id = ?", [attempt[0].quiz_id])

    const passed = score >= quiz[0].passing_score

    // Update attempt
    await connection.query("UPDATE quiz_attempts SET score = ?, passed = ?, completed_at = NOW() WHERE id = ?", [
      score,
      passed,
      req.params.attemptId,
    ])

    await connection.release()

    res.json({ score: Math.round(score), passed })
  } catch (error) {
    console.error("Complete quiz error:", error)
    res.status(500).json({ error: "Failed to complete quiz" })
  }
})

export default router
