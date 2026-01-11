import { io, type Socket } from "socket.io-client"

let socket: Socket | null = null

export const initializeQuizSocket = (
  quizId: string,
  onQuestionReceived: (question: any) => void,
  onUserJoined: (data: any) => void,
  onAnswerSubmitted: (data: any) => void,
  onQuizEnded: (data: any) => void,
) => {
  socket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000", {
    reconnection: true,
  })

  socket.on("connect", () => {
    console.log("Connected to quiz server")
    socket?.emit("join-quiz", quizId)
  })

  socket.on("question", onQuestionReceived)
  socket.on("user-joined", onUserJoined)
  socket.on("answer-submitted", onAnswerSubmitted)
  socket.on("quiz-ended", onQuizEnded)

  return socket
}

export const submitQuizAnswer = (quizId: string, questionId: number, answer: number) => {
  if (socket) {
    socket.emit("submit-answer", { quizId, questionId, answer })
  }
}

export const leaveQuiz = (quizId: string) => {
  if (socket) {
    socket.emit("leave-quiz", quizId)
    socket.disconnect()
    socket = null
  }
}

export const getSocket = () => socket
