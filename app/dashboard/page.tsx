"use client"

import { useEffect, useState } from "react"
import { getAuthHeader } from "@/lib/auth"
import { BookOpen, Award, TrendingUp, Clock } from "lucide-react"

interface Stats {
  totalCourses: number
  completedCourses: number
  studyHours: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const headers = getAuthHeader()
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/stats`, {
          headers: headers as Record<string, string>,
        })

        if (response.ok) {
          const data = await response.json()
          setStats(data)
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-color-text mb-2">Welcome Back!</h1>
        <p className="text-color-text-secondary">Here's your learning overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-color-background border border-color-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-color-text">Total Courses</h3>
            <BookOpen className="text-color-primary" size={24} />
          </div>
          <p className="text-3xl font-bold text-color-text">{loading ? "-" : stats?.totalCourses || 0}</p>
          <p className="text-sm text-color-text-secondary mt-2">Courses enrolled</p>
        </div>

        <div className="bg-color-background border border-color-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-color-text">Completed</h3>
            <Award className="text-color-primary" size={24} />
          </div>
          <p className="text-3xl font-bold text-color-text">{loading ? "-" : stats?.completedCourses || 0}</p>
          <p className="text-sm text-color-text-secondary mt-2">Courses completed</p>
        </div>

        <div className="bg-color-background border border-color-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-color-text">Study Hours</h3>
            <Clock className="text-color-primary" size={24} />
          </div>
          <p className="text-3xl font-bold text-color-text">{loading ? "-" : stats?.studyHours || 0}h</p>
          <p className="text-sm text-color-text-secondary mt-2">Total study time</p>
        </div>

        <div className="bg-color-background border border-color-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-color-text">Progress</h3>
            <TrendingUp className="text-color-primary" size={24} />
          </div>
          <p className="text-3xl font-bold text-color-text">85%</p>
          <p className="text-sm text-color-text-secondary mt-2">Overall progress</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-color-background border border-color-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-color-text mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex items-center justify-between py-3 border-b border-color-border last:border-b-0"
            >
              <div>
                <p className="font-semibold text-color-text">Completed lesson in JavaScript Fundamentals</p>
                <p className="text-sm text-color-text-secondary">2 hours ago</p>
              </div>
              <div className="text-color-primary font-semibold">✓</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
