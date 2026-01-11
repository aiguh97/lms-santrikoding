"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { getAuthHeader } from "@/lib/auth"
import { ChevronLeft, ChevronRight, CheckCircle2, BookOpen } from "lucide-react"

interface Lesson {
  id: number
  title: string
  description: string
  content: string
  video_url: string
  duration_minutes: number
}

export default function LessonPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id as string
  const lessonId = params.lessonId as string
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [completed, setCompleted] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLesson()
  }, [lessonId])

  const fetchLesson = async () => {
    try {
      // For now, we'll use mock data since we need to add lesson routes to backend
      setLesson({
        id: Number(lessonId),
        title: "Introduction to JavaScript",
        description: "Learn the basics of JavaScript programming",
        content: `
          <h2>Welcome to JavaScript!</h2>
          <p>JavaScript is a versatile programming language that powers interactive web applications.</p>
          
          <h3>Key Topics:</h3>
          <ul>
            <li>Variables and Data Types</li>
            <li>Functions</li>
            <li>Control Flow</li>
            <li>DOM Manipulation</li>
          </ul>
          
          <p>In this lesson, we'll cover the fundamentals of JavaScript and how to use it effectively in your projects.</p>
        `,
        video_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        duration_minutes: 45,
      })
    } catch (error) {
      console.error("Failed to fetch lesson:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkComplete = async () => {
    try {
      const headers = getAuthHeader()
      // API call to mark lesson complete would go here
      setCompleted(true)
    } catch (error) {
      console.error("Failed to mark complete:", error)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!lesson) {
    return <div className="text-center py-12">Lesson not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/dashboard/courses/${courseId}`}
          className="flex items-center gap-2 text-color-primary hover:text-color-primary-dark"
        >
          <ChevronLeft size={20} />
          <span>Back to Course</span>
        </Link>

        {completed && (
          <div className="flex items-center gap-2 text-color-primary">
            <CheckCircle2 size={20} />
            <span className="font-semibold">Completed!</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Video Section */}
          {lesson.video_url && (
            <div className="bg-color-background border border-color-border rounded-xl overflow-hidden">
              <div className="aspect-video bg-black">
                <iframe
                  width="100%"
                  height="100%"
                  src={lesson.video_url}
                  title={lesson.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          {/* Lesson Content */}
          <div className="bg-color-background border border-color-border rounded-xl p-6">
            <h1 className="text-3xl font-bold text-color-text mb-2">{lesson.title}</h1>
            <p className="text-color-text-secondary mb-6">{lesson.description}</p>

            <div className="prose prose-sm max-w-none">
              <div className="text-color-text" dangerouslySetInnerHTML={{ __html: lesson.content }} />
            </div>

            <div className="mt-8 pt-6 border-t border-color-border flex gap-3">
              <button
                onClick={handleMarkComplete}
                disabled={completed}
                className="flex-1 bg-color-primary text-white py-2 rounded-lg hover:bg-color-primary-dark disabled:opacity-50 font-semibold"
              >
                {completed ? "✓ Completed" : "Mark as Complete"}
              </button>
              <button className="px-6 py-2 border border-color-border text-color-text rounded-lg hover:bg-color-surface">
                Save
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Lesson Info */}
          <div className="bg-color-background border border-color-border rounded-xl p-6">
            <h3 className="font-bold text-color-text mb-4">Lesson Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-color-primary" />
                <div>
                  <p className="text-color-text-secondary">Duration</p>
                  <p className="font-semibold text-color-text">{lesson.duration_minutes} minutes</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} className={completed ? "text-color-primary" : "text-color-text-secondary"} />
                <div>
                  <p className="text-color-text-secondary">Status</p>
                  <p className="font-semibold text-color-text">{completed ? "Completed" : "In Progress"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-2">
            <button className="w-full flex items-center gap-2 px-4 py-3 rounded-lg border border-color-border text-color-text hover:bg-color-surface transition">
              <ChevronLeft size={18} />
              <span>Previous Lesson</span>
            </button>
            <button className="w-full flex items-center gap-2 px-4 py-3 rounded-lg bg-color-primary text-white hover:bg-color-primary-dark transition">
              <span>Next Lesson</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
