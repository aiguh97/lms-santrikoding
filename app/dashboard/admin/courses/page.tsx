"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { getAuthHeader } from "@/lib/auth"
import { Plus, Edit2, Trash2, Eye } from "lucide-react"

interface Course {
  id: number
  title: string
  category: string
  level: string
  price: number
  created_at: string
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses`, {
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

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure?")) return

    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses/${id}`, {
        method: "DELETE",
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        setCourses(courses.filter((c) => c.id !== id))
      }
    } catch (error) {
      console.error("Failed to delete course:", error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-color-text">Manage Courses</h1>
        <Link
          href="/dashboard/admin/courses/create"
          className="flex items-center gap-2 bg-color-primary text-white px-4 py-2 rounded-lg hover:bg-color-primary-dark"
        >
          <Plus size={20} />
          Create Course
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="bg-color-background border border-color-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-color-surface border-b border-color-border">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Title</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Category</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Level</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Price</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-color-border">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-color-surface transition">
                  <td className="px-6 py-4 text-color-text">{course.title}</td>
                  <td className="px-6 py-4 text-color-text-secondary">{course.category}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-color-primary/10 text-color-primary rounded-full text-sm capitalize">
                      {course.level}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-color-text font-semibold">Rp {course.price.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/admin/courses/${course.id}/view`}
                        className="text-color-primary hover:text-color-primary-dark"
                      >
                        <Eye size={18} />
                      </Link>
                      <Link
                        href={`/dashboard/admin/courses/${course.id}/edit`}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <Edit2 size={18} />
                      </Link>
                      <button onClick={() => handleDelete(course.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {courses.length === 0 && (
            <div className="text-center py-12 text-color-text-secondary">No courses yet. Create your first course!</div>
          )}
        </div>
      )}
    </div>
  )
}
