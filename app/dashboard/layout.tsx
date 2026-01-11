"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Menu, X, LogOut, Settings, LayoutDashboard, BookOpen, Users } from "lucide-react"
import { getToken, getCurrentUser, logout, type User } from "@/lib/auth"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      router.push("/login")
      return
    }

    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser()
        setUser(userData)
      } catch (error) {
        router.push("/login")
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [router])

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  if (!user) {
    return null
  }

  const isAdmin = user.role === "admin"

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", admin: false },
    { icon: BookOpen, label: "My Courses", href: "/dashboard/courses", admin: false },
    ...(isAdmin ? [{ icon: BookOpen, label: "Manage Courses", href: "/dashboard/admin/courses", admin: true }] : []),
    ...(isAdmin ? [{ icon: Users, label: "Users", href: "/dashboard/admin/users", admin: true }] : []),
    { icon: Settings, label: "Settings", href: "/dashboard/settings", admin: false },
  ]

  return (
    <div className="flex h-screen bg-color-surface">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } fixed inset-y-0 left-0 z-50 w-64 bg-color-background border-r border-color-border transition-transform md:relative md:translate-x-0`}
      >
        <div className="p-6 border-b border-color-border">
          <h1 className="text-2xl font-bold text-color-primary">SANTRIKODING</h1>
          <p className="text-sm text-color-text-secondary mt-1">{isAdmin ? "Admin Panel" : "Student Dashboard"}</p>
        </div>

        <nav className="p-6 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-2 rounded-lg text-color-text-secondary hover:bg-color-surface hover:text-color-text transition"
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-color-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-color-primary/20 rounded-full flex items-center justify-center">
             <span className="text-color-primary font-semibold">
  {user.fullName?.charAt(0)?.toUpperCase() ?? "?"}
</span>

            </div>
            <div className="flex-1">
              <p className="font-semibold text-color-text text-sm">{user.fullName}</p>
              <p className="text-xs text-color-text-secondary">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 text-color-text-secondary hover:bg-color-surface rounded-lg transition text-sm"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-color-background border-b border-color-border px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden text-color-text hover:text-color-primary"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="flex-1"></div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-color-text">{user.fullName}</p>
              <p className="text-xs text-color-text-secondary capitalize">{user.role}</p>
            </div>
            <div className="w-10 h-10 bg-color-primary/20 rounded-full flex items-center justify-center">
              {/* <span className="text-color-primary font-semibold">{user.fullName.charAt(0).toUpperCase()}</span> */}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}
