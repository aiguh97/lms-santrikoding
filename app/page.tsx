"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Clock, TrendingUp, Award, Zap, CheckCircle2 } from "lucide-react"

type User = {
  full_name: string
}

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")

    if (!token) {
      router.replace("/auth/login")
      return
    }

    fetch("/api/users/profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          // token invalid / expired
          localStorage.removeItem("token")
          router.replace("/auth/login")
          throw new Error("Unauthorized")
        }
        return res.json()
      })
      .then((data) => {
        if (data?.success) {
          setUser(data.data)
        }
      })
      .catch((err) => {
        console.error("Error fetching user:", err)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [router])

  if (loading) {
    return <div className="p-8 text-gray-600">Loading dashboard...</div>
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">
          Welcome back, {user?.full_name || "User"}!
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Learning Progress"
          value="15"
          subtitle="Total Course"
          icon={<TrendingUp />}
          color="blue"
        />
        <StatCard
          title="Achievements"
          value="1"
          subtitle="Course Selesai"
          icon={<CheckCircle2 />}
          color="green"
        />
        <StatCard
          title="In Progress"
          value="14"
          subtitle="Belum Selesai"
          icon={<Zap />}
          color="orange"
        />
        <StatCard
          title="Certifications"
          value="1"
          subtitle="Sertifikat"
          icon={<Award />}
          color="purple"
        />
      </div>

      {/* Progress + Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-4">Learning Progress</h2>

          <div>
            <div className="flex justify-between mb-2">
              <span>Overall Completion</span>
              <span className="font-bold text-blue-600">6.7%</span>
            </div>

            <div className="h-3 bg-gray-200 rounded-full">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-green-400 to-blue-500"
                style={{ width: "6.7%" }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <SmallStat title="Study Hours" value="308" icon={<Clock />} color="green" />
          <SmallStat title="Day Streak" value="0" icon={<Zap />} color="orange" />
        </div>
      </div>
    </div>
  )
}

/* ================== */
/* Helper Components  */
/* ================== */

function StatCard({ title, value, subtitle, icon, color }: any) {
  return (
    <div className={`bg-${color}-50 rounded-2xl p-6 shadow-sm`}>
      <div className="flex justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className={`text-4xl font-bold text-${color}-600`}>{value}</p>
          <p className="text-xs text-gray-500">{subtitle}</p>
        </div>
        <div className={`bg-${color}-200 p-3 rounded-lg`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

function SmallStat({ title, value, icon, color }: any) {
  return (
    <div className={`bg-${color}-50 rounded-2xl p-6 shadow-sm`}>
      <div className="flex justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className={`text-4xl font-bold text-${color}-600`}>{value}</p>
        </div>
        <div className={`bg-${color}-200 p-3 rounded-lg`}>
          {icon}
        </div>
      </div>
    </div>
  )
}
