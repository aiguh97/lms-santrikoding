"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { getAuthHeader } from "@/lib/auth"
import { BookOpen } from "lucide-react"

interface Enrollment {
  id: number
  title: string
  thumbnail: string
  price: number
  progress_percentage: number
  status: string
}

export default function MyCoursesPage() {
  const [courses, setCourses] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/enrollments/my-courses`, {
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        const data = await response.json()
        setCourses(data)
      }
    } catch (error) {
      console.error("Failed to fetch courses:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-color-text">My Courses</h1>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : courses.length === 0 ? (
        <div className="bg-color-background border border-color-border rounded-xl p-12 text-center">
          <BookOpen size={48} className="mx-auto text-color-text-secondary mb-4" />
          <p className="text-color-text-secondary mb-4">You haven't enrolled in any courses yet</p>
          <Link
            href="/"
            className="inline-block bg-color-primary text-white px-6 py-2 rounded-lg hover:bg-color-primary-dark"
          >
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-color-background border border-color-border rounded-xl overflow-hidden hover:shadow-lg transition"
            >
              <div className="bg-gradient-to-r from-color-primary/20 to-color-primary/10 h-32"></div>
              <div className="p-4">
                <h3 className="font-bold text-color-text mb-2">{course.title}</h3>

                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs text-color-text-secondary mb-1">
                    <span>Progress</span>
                    <span>{Math.round(course.progress_percentage)}%</span>
                  </div>
                  <div className="w-full bg-color-surface rounded-full h-2">
                    <div
                      className="bg-color-primary h-2 rounded-full transition-all"
                      style={{ width: `${course.progress_percentage}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-color-text-secondary mb-4">
                  <span className="capitalize bg-color-surface px-2 py-1 rounded">{course.status}</span>
                  <span className="font-semibold">Rp {course.price.toLocaleString()}</span>
                </div>

                <Link
                  href={`/dashboard/courses/${course.id}`}
                  className="block w-full text-center bg-color-primary text-white py-2 rounded-lg hover:bg-color-primary-dark transition text-sm font-semibold"
                >
                  Continue Learning
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
