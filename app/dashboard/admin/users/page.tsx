"use client"

import { useEffect, useState } from "react"
import { getAuthHeader } from "@/lib/auth"
import { Trash2 } from "lucide-react"

interface UserData {
  id: number
  email: string
  full_name: string
  role: string
  created_at: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/all`, {
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error("Failed to fetch users:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (id: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return

    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}`, {
        method: "DELETE",
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        setUsers(users.filter((u) => u.id !== id))
      }
    } catch (error) {
      console.error("Failed to delete user:", error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-color-text">Manage Users</h1>
        <div className="text-sm text-color-text-secondary">Total: {users.length} users</div>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="bg-color-background border border-color-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-color-surface border-b border-color-border">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Role</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Joined</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-color-text">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-color-border">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-color-surface transition">
                  <td className="px-6 py-4 text-color-text font-medium">{user.full_name}</td>
                  <td className="px-6 py-4 text-color-text-secondary">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-color-primary/10 text-color-primary rounded-full text-xs capitalize font-medium">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-color-text-secondary text-sm">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {users.length === 0 && <div className="text-center py-12 text-color-text-secondary">No users found</div>}
        </div>
      )}
    </div>
  )
}
