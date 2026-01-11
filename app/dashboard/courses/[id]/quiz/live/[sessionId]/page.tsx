"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { initializeQuizSocket, submitQuizAnswer, leaveQuiz } from "@/lib/quiz-socket"
import { Zap, Award } from "lucide-react"

interface LiveQuestion {
  id: number
  question_text: string
  choices: Array<{ id: number; choice_text: string }>
  time_left: number
}

interface Participant {
  id: string
  name: string
  score: number
  answered: boolean
}

export default function LiveQuizPage() {
  const params = useParams()
  const sessionId = params.sessionId as string

  const [question, setQuestion] = useState<LiveQuestion | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const socket = initializeQuizSocket(
      sessionId,
      (receivedQuestion) => {
        setQuestion(receivedQuestion)
        setSubmitted(false)
      },
      (data) => {
        setParticipants((prev) => [...prev, data.user])
      },
      (data) => {
        if (data.isCorrect) {
          setScore((prev) => prev + 1)
        }
        setSubmitted(true)
      },
      (data) => {
        console.log("Quiz ended", data)
      },
    )

    setConnected(true)

    return () => {
      leaveQuiz(sessionId)
    }
  }, [sessionId])

  const handleAnswerClick = (choiceId: number) => {
    if (!submitted && question) {
      submitQuizAnswer(sessionId, question.id, choiceId)
    }
  }

  if (!connected || !question) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin">
            <Zap size={48} className="text-color-primary mx-auto" />
          </div>
          <p className="text-color-text-secondary mt-4">Waiting for next question...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-color-primary to-color-primary-dark p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between text-white mb-8">
          <div className="text-3xl font-bold">SANTRIKODING LIVE QUIZ</div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm opacity-80">Your Score</p>
              <p className="text-3xl font-bold">{score}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-80">Players Online</p>
              <p className="text-3xl font-bold">{participants.length}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Question Area */}
          <div className="lg:col-span-3">
            {/* Timer */}
            <div className="bg-white rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-color-text">Time Remaining</h2>
                <div className={`text-4xl font-bold ${question.time_left < 5 ? "text-red-600" : "text-color-primary"}`}>
                  {question.time_left}s
                </div>
              </div>
              <div className="w-full h-3 bg-color-surface rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${question.time_left < 5 ? "bg-red-600" : "bg-color-primary"}`}
                  style={{ width: `${(question.time_left / 30) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Question */}
            <div className="bg-white rounded-xl p-8 mb-6">
              <h1 className="text-3xl font-bold text-color-text mb-8">{question.question_text}</h1>

              <div className="grid grid-cols-2 gap-4">
                {question.choices.map((choice, index) => (
                  <button
                    key={choice.id}
                    onClick={() => handleAnswerClick(choice.id)}
                    disabled={submitted}
                    className={`p-6 rounded-lg font-bold text-lg transition transform hover:scale-105 ${
                      submitted ? "opacity-60 cursor-not-allowed" : "hover:shadow-lg cursor-pointer active:scale-95"
                    } ${
                      ["bg-blue-500", "bg-red-500", "bg-yellow-500", "bg-green-500"][index] || "bg-purple-500"
                    } text-white`}
                  >
                    {choice.choice_text}
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
            {submitted && (
              <div className="bg-green-100 border border-green-500 text-green-700 px-4 py-3 rounded-xl text-center font-semibold">
                ✓ Answer submitted! Waiting for others...
              </div>
            )}
          </div>

          {/* Leaderboard */}
          <div className="bg-white rounded-xl p-6 max-h-96 overflow-y-auto">
            <h3 className="font-bold text-lg text-color-text mb-4 flex items-center gap-2">
              <Award size={20} className="text-color-primary" />
              Leaderboard
            </h3>

            <div className="space-y-2">
              {participants
                .sort((a, b) => b.score - a.score)
                .slice(0, 10)
                .map((participant, index) => (
                  <div
                    key={participant.id}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      index === 0
                        ? "bg-yellow-100 border border-yellow-500"
                        : index === 1
                          ? "bg-gray-100 border border-gray-500"
                          : index === 2
                            ? "bg-orange-100 border border-orange-500"
                            : "bg-color-surface"
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-1">
                      <span className={`font-bold ${index < 3 ? "text-lg" : ""}`}>#{index + 1}</span>
                      <span className="font-semibold text-sm text-color-text truncate">{participant.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {participant.answered && (
                        <span className="text-xs bg-green-200 text-green-700 px-2 py-1 rounded">✓</span>
                      )}
                      <span className="font-bold text-color-primary">{participant.score}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
