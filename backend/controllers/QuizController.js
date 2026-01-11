const Quiz = require("../models/Quiz")
const { sendSuccess, sendError } = require("../utils/response")
const { asyncHandler } = require("../utils/error-handler")

class QuizController {
  static getQuizById = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id)

    if (!quiz) {
      return sendError(res, "Quiz not found", 404)
    }

    sendSuccess(res, quiz)
  })

  static startQuiz = asyncHandler(async (req, res) => {
    const attempt = await Quiz.startAttempt(req.userId, req.params.id)
    sendSuccess(res, attempt, "Quiz attempt started", 201)
  })

  static submitAnswer = asyncHandler(async (req, res) => {
    const { questionId, choiceId } = req.body

    if (!questionId || !choiceId) {
      return sendError(res, "questionId and choiceId are required", 400)
    }

    const result = await Quiz.submitAnswer(req.params.attemptId, questionId, choiceId)
    sendSuccess(res, result)
  })

  static completeQuiz = asyncHandler(async (req, res) => {
    const result = await Quiz.completeAttempt(req.params.attemptId)
    sendSuccess(res, result, "Quiz completed")
  })
}

module.exports = QuizController
