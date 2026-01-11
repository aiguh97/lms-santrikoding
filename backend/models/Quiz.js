const pool = require("../config/database")

class Quiz {
  static async findById(id) {
    const [quizzes] = await pool.query("SELECT * FROM quizzes WHERE id = ?", [id])

    if (quizzes.length === 0) return null

    const quiz = quizzes[0]

    // Get questions
    const [questions] = await pool.query("SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sequence", [id])

    // Get choices for each question
    for (const question of questions) {
      const [choices] = await pool.query(
        "SELECT id, choice_text, sequence FROM quiz_choices WHERE question_id = ? ORDER BY sequence",
        [question.id],
      )
      question.choices = choices
    }

    quiz.questions = questions
    return quiz
  }

  static async startAttempt(userId, quizId) {
    const [result] = await pool.query("INSERT INTO quiz_attempts (user_id, quiz_id) VALUES (?, ?)", [userId, quizId])
    return { id: result.insertId, userId, quizId }
  }

  static async submitAnswer(attemptId, questionId, choiceId) {
    const [choices] = await pool.query("SELECT is_correct FROM quiz_choices WHERE id = ?", [choiceId])

    const isCorrect = choices.length > 0 ? choices[0].is_correct : false
    const pointsEarned = isCorrect ? 1 : 0

    const [result] = await pool.query(
      "INSERT INTO quiz_answers (attempt_id, question_id, user_answer, is_correct, points_earned) VALUES (?, ?, ?, ?, ?)",
      [attemptId, questionId, choiceId, isCorrect, pointsEarned],
    )

    return { isCorrect, pointsEarned }
  }

  static async completeAttempt(attemptId) {
    // Get total points
    const [scoreResult] = await pool.query(
      "SELECT SUM(points_earned) as total_points, COUNT(DISTINCT question_id) as total_questions FROM quiz_answers WHERE attempt_id = ?",
      [attemptId],
    )

    const totalPoints = scoreResult[0].total_points || 0
    const totalQuestions = scoreResult[0].total_questions || 0
    const score = totalQuestions > 0 ? (totalPoints / totalQuestions) * 100 : 0

    // Get quiz details
    const [attempt] = await pool.query("SELECT quiz_id FROM quiz_attempts WHERE id = ?", [attemptId])
    const [quiz] = await pool.query("SELECT passing_score FROM quizzes WHERE id = ?", [attempt[0].quiz_id])

    const passed = score >= quiz[0].passing_score

    // Update attempt
    await pool.query("UPDATE quiz_attempts SET score = ?, passed = ?, completed_at = NOW() WHERE id = ?", [
      score,
      passed,
      attemptId,
    ])

    return { score: Math.round(score), passed }
  }
}

module.exports = Quiz
