"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getAuthHeader } from "@/lib/auth"
import { Clock, CheckCircle2, AlertCircle } from "lucide-react"

interface Question {
  id: number
  question_text: string
  choices: Array<{ id: number; choice_text: string }>
}

interface QuizData {
  id: number
  title: string
  description: string
  quiz_type: string
  time_limit_minutes: number
  passing_score: number
  questions: Question[]
}

export default function QuizPage() {
  const params = useParams()
  const router = useRouter()
  const quizId = params.quizId as string
  const courseId = params.id as string

  const [quiz, setQuiz] = useState<QuizData | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const [quizStarted, setQuizStarted] = useState(false)

  useEffect(() => {
    fetchQuiz()
  }, [quizId])

  useEffect(() => {
    if (quizStarted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (quizStarted && timeLeft === 0 && quiz) {
      handleSubmitQuiz()
    }
  }, [timeLeft, quizStarted])

  const fetchQuiz = async () => {
    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quizzes/${quizId}`, {
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        const data = await response.json()
        setQuiz(data)
        setTimeLeft(data.time_limit_minutes * 60)
      }
    } catch (error) {
      console.error("Failed to fetch quiz:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleStartQuiz = async () => {
    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quizzes/${quizId}/start`, {
        method: "POST",
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        const data = await response.json()
        setQuizStarted(true)
        sessionStorage.setItem("attemptId", data.attemptId)
      }
    } catch (error) {
      console.error("Failed to start quiz:", error)
    }
  }

  const handleAnswerSelect = (choiceId: number) => {
    if (!submitted) {
      setSelectedAnswers({
        ...selectedAnswers,
        [quiz!.questions[currentQuestion].id]: choiceId,
      })
    }
  }

  const handleNextQuestion = () => {
    if (quiz && currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmitQuiz = async () => {
    const attemptId = sessionStorage.getItem("attemptId")
    if (!attemptId || !quiz) return

    try {
      const headers = getAuthHeader()

      // Submit all answers
      for (const [questionId, choiceId] of Object.entries(selectedAnswers)) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quizzes/attempt/${attemptId}/answer`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(headers as Record<string, string>),
          },
          body: JSON.stringify({
            questionId: Number(questionId),
            choiceId,
          }),
        })
      }

      // Complete quiz
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quizzes/attempt/${attemptId}/complete`, {
        method: "POST",
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        const result = await response.json()
        setSubmitted(true)
        sessionStorage.setItem("quizResult", JSON.stringify(result))
      }
    } catch (error) {
      console.error("Failed to submit quiz:", error)
      alert("Error submitting quiz")
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`
  }

  if (loading) {
    return <div className="text-center py-12">Loading quiz...</div>
  }

  if (!quiz) {
    return <div className="text-center py-12">Quiz not found</div>
  }

  if (!quizStarted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-color-background border border-color-border rounded-xl p-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-color-text mb-2">{quiz.title}</h1>
            <p className="text-color-text-secondary mb-6">{quiz.description}</p>

            <div className="grid grid-cols-3 gap-4 mb-8 py-6 border-y border-color-border">
              <div>
                <p className="text-color-text-secondary text-sm">Questions</p>
                <p className="text-2xl font-bold text-color-text">{quiz.questions.length}</p>
              </div>
              <div>
                <p className="text-color-text-secondary text-sm">Time Limit</p>
                <p className="text-2xl font-bold text-color-text">{quiz.time_limit_minutes} min</p>
              </div>
              <div>
                <p className="text-color-text-secondary text-sm">Passing Score</p>
                <p className="text-2xl font-bold text-color-text">{quiz.passing_score}%</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8 text-left">
              <div className="flex gap-3">
                <AlertCircle className="text-blue-600 flex-shrink-0" size={20} />
                <div className="text-sm text-blue-900">
                  <p className="font-semibold mb-1">Tips for success:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Read each question carefully</li>
                    <li>• Manage your time wisely</li>
                    <li>• You can review answers before submitting</li>
                  </ul>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartQuiz}
              className="w-full bg-color-primary text-white py-3 rounded-lg hover:bg-color-primary-dark font-bold text-lg"
            >
              Start Quiz
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (submitted) {
    const result = JSON.parse(sessionStorage.getItem("quizResult") || "{}")
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-color-background border border-color-border rounded-xl p-8 text-center">
          <div className={`flex justify-center mb-6 ${result.passed ? "text-green-600" : "text-red-600"}`}>
            <CheckCircle2 size={64} />
          </div>

          <h1 className="text-3xl font-bold text-color-text mb-2">
            {result.passed ? "Congratulations!" : "Quiz Completed"}
          </h1>

          <div className="text-5xl font-bold text-color-primary my-6">{Math.round(result.score)}%</div>

          <p className="text-color-text-secondary mb-6">
            {result.passed ? "You passed this quiz! Great job!" : "Keep practicing to improve your score."}
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/dashboard/courses/${courseId}`)}
              className="flex-1 bg-color-primary text-white py-2 rounded-lg hover:bg-color-primary-dark font-semibold"
            >
              Back to Course
            </button>
            <button
              onClick={() => {
                sessionStorage.removeItem("attemptId")
                sessionStorage.removeItem("quizResult")
                window.location.reload()
              }}
              className="flex-1 border border-color-border text-color-text py-2 rounded-lg hover:bg-color-surface font-semibold"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  const question = quiz.questions[currentQuestion]
  const selectedAnswer = selectedAnswers[question.id]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-color-background border border-color-border rounded-xl p-4">
        <div>
          <p className="text-sm text-color-text-secondary">
            Question {currentQuestion + 1} of {quiz.questions.length}
          </p>
          <div className="w-48 h-2 bg-color-surface rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-color-primary transition-all"
              style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className={`text-right ${timeLeft < 60 ? "text-red-600" : "text-color-text"}`}>
          <Clock size={20} className="inline mr-2" />
          <span className="font-bold text-xl">{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Question */}
      <div className="bg-color-background border border-color-border rounded-xl p-8">
        <h2 className="text-2xl font-bold text-color-text mb-8">{question.question_text}</h2>

        {/* Answer Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.choices.map((choice, index) => (
            <button
              key={choice.id}
              onClick={() => handleAnswerSelect(choice.id)}
              className={`p-4 rounded-lg border-2 transition text-left font-semibold ${
                selectedAnswer === choice.id
                  ? "border-color-primary bg-color-primary/10 text-color-primary"
                  : "border-color-border hover:border-color-primary text-color-text"
              }`}
            >
              <span className="inline-block w-8 h-8 rounded-full bg-color-surface mr-3 text-center leading-8">
                {String.fromCharCode(65 + index)}
              </span>
              {choice.choice_text}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3 justify-between">
        <button
          onClick={handlePreviousQuestion}
          disabled={currentQuestion === 0}
          className="px-6 py-2 border border-color-border text-color-text rounded-lg hover:bg-color-surface disabled:opacity-50 font-semibold"
        >
          Previous
        </button>

        <div className="flex gap-2">
          {quiz.questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-10 h-10 rounded-lg font-semibold transition ${
                index === currentQuestion
                  ? "bg-color-primary text-white"
                  : selectedAnswers[quiz.questions[index].id]
                    ? "bg-color-primary/20 text-color-primary"
                    : "bg-color-surface text-color-text"
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {currentQuestion < quiz.questions.length - 1 ? (
            <button
              onClick={handleNextQuestion}
              className="px-6 py-2 bg-color-primary text-white rounded-lg hover:bg-color-primary-dark font-semibold"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmitQuiz}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
            >
              Submit Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
