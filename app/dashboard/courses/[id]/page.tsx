"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { getAuthHeader } from "@/lib/auth"
import { ChevronRight, BookOpen, Clock, Award } from "lucide-react"

interface Module {
  id: number
  title: string
  description: string
  lessons: Lesson[]
}

interface Lesson {
  id: number
  title: string
  duration_minutes: number
}

interface Course {
  id: number
  title: string
  description: string
  level: string
  duration_minutes: number
  modules: Module[]
}

export default function CourseDetailPage() {
  const params = useParams()
  const courseId = params.id as string
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCourse()
  }, [courseId])

  const fetchCourse = async () => {
    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses/${courseId}`, {
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        const data = await response.json()
        setCourse(data)
      }
    } catch (error) {
      console.error("Failed to fetch course:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!course) {
    return <div className="text-center py-12">Course not found</div>
  }

  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard/courses"
            className="text-color-primary hover:text-color-primary-dark mb-2 flex items-center gap-1"
          >
            <span>← Back to Courses</span>
          </Link>
          <h1 className="text-3xl font-bold text-color-text mt-2">{course.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Course Description */}
          <div className="bg-color-background border border-color-border rounded-xl p-6">
            <h2 className="text-xl font-bold text-color-text mb-3">About This Course</h2>
            <p className="text-color-text-secondary leading-relaxed">{course.description}</p>

            <div className="flex flex-wrap gap-6 mt-6">
              <div className="flex items-center gap-2">
                <Clock size={20} className="text-color-primary" />
                <div>
                  <p className="text-sm text-color-text-secondary">Duration</p>
                  <p className="font-semibold text-color-text">{course.duration_minutes} minutes</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen size={20} className="text-color-primary" />
                <div>
                  <p className="text-sm text-color-text-secondary">Total Lessons</p>
                  <p className="font-semibold text-color-text">{totalLessons} lessons</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Award size={20} className="text-color-primary" />
                <div>
                  <p className="text-sm text-color-text-secondary">Level</p>
                  <p className="font-semibold text-color-text capitalize">{course.level}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Modules and Lessons */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-color-text">Course Content</h2>

            {course.modules.map((module, moduleIndex) => (
              <div
                key={module.id}
                className="bg-color-background border border-color-border rounded-xl overflow-hidden"
              >
                <div className="bg-color-surface px-6 py-4 border-b border-color-border">
                  <h3 className="font-bold text-color-text">
                    Module {moduleIndex + 1}: {module.title}
                  </h3>
                  <p className="text-sm text-color-text-secondary mt-1">{module.lessons.length} lessons</p>
                </div>

                <div className="divide-y divide-color-border">
                  {module.lessons.map((lesson, lessonIndex) => (
                    <Link
                      key={lesson.id}
                      href={`/dashboard/courses/${courseId}/lessons/${lesson.id}`}
                      className="px-6 py-4 flex items-center justify-between hover:bg-color-surface transition"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <span className="text-color-text-secondary font-semibold">{lessonIndex + 1}.</span>
                        <div>
                          <p className="font-semibold text-color-text">{lesson.title}</p>
                          <p className="text-sm text-color-text-secondary">{lesson.duration_minutes} minutes</p>
                        </div>
                      </div>
                      <ChevronRight size={20} className="text-color-text-secondary" />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar - Progress */}
        <div className="space-y-4">
          <div className="bg-color-background border border-color-border rounded-xl p-6">
            <h3 className="font-bold text-color-text mb-4">Your Progress</h3>

            <div className="mb-4">
              <div className="flex items-center justify-between text-sm text-color-text-secondary mb-2">
                <span>Overall Completion</span>
                <span>0%</span>
              </div>
              <div className="w-full bg-color-surface rounded-full h-3">
                <div className="bg-color-primary h-3 rounded-full" style={{ width: "0%" }}></div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-color-text-secondary">
                <span>Lessons Completed</span>
                <span className="font-semibold text-color-text">0 / {totalLessons}</span>
              </div>
              <div className="flex items-center justify-between text-color-text-secondary">
                <span>Quizzes Passed</span>
                <span className="font-semibold text-color-text">0</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-color-border">
              <button className="w-full bg-color-primary text-white py-2 rounded-lg hover:bg-color-primary-dark font-semibold">
                Download Certificate
              </button>
            </div>
          </div>

          {/* Course Stats */}
          <div className="bg-gradient-to-br from-color-primary/10 to-color-primary/5 border border-color-border rounded-xl p-6">
            <h3 className="font-bold text-color-text mb-4">Course Info</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-color-text-secondary">Difficulty Level</p>
                <p className="font-semibold text-color-text capitalize">{course.level}</p>
              </div>
              <div>
                <p className="text-color-text-secondary">Total Duration</p>
                <p className="font-semibold text-color-text">{course.duration_minutes} minutes</p>
              </div>
              <div>
                <p className="text-color-text-secondary">Modules</p>
                <p className="font-semibold text-color-text">{course.modules.length} modules</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
