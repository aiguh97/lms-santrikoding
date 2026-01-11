"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { getAuthHeader, getCurrentUser, type User } from "@/lib/auth"

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    bio: "",
  })

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser()
        setUser(userData)
        setFormData({
          fullName: userData.fullName,
          phone: "",
          bio: "",
        })
      } catch (error) {
        console.error("Failed to fetch user:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const headers = getAuthHeader()
      const formDataObj = new FormData()
      formDataObj.append("fullName", formData.fullName)
      formDataObj.append("phone", formData.phone)
      formDataObj.append("bio", formData.bio)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`, {
        method: "PUT",
        headers: headers as Record<string, string>,
        body: formDataObj,
      })

      if (response.ok) {
        alert("Profile updated successfully!")
      }
    } catch (error) {
      console.error("Failed to update profile:", error)
      alert("Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-color-text">Settings</h1>
        <p className="text-color-text-secondary mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile Settings */}
      <div className="bg-color-background border border-color-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-color-text mb-6">Profile Information</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-color-text mb-3">Profile Picture</label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-color-primary/20 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-color-primary">{user?.fullName.charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <button
                  type="button"
                  className="px-4 py-2 bg-color-primary text-white rounded-lg hover:bg-color-primary-dark text-sm font-semibold"
                >
                  Upload Photo
                </button>
                <p className="text-xs text-color-text-secondary mt-1">JPG or PNG, max 1MB</p>
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-color-text mb-2">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-color-border rounded-lg focus:outline-none focus:ring-2 focus:ring-color-primary"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-color-text mb-2">Email</label>
            <input
              type="email"
              value={user?.email}
              disabled
              className="w-full px-4 py-2 border border-color-border rounded-lg bg-color-surface text-color-text-secondary cursor-not-allowed"
            />
            <p className="text-xs text-color-text-secondary mt-1">Email cannot be changed</p>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-color-text mb-2">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+62 812-3456-7890"
              className="w-full px-4 py-2 border border-color-border rounded-lg focus:outline-none focus:ring-2 focus:ring-color-primary"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-color-text mb-2">Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us about yourself..."
              rows={4}
              className="w-full px-4 py-2 border border-color-border rounded-lg focus:outline-none focus:ring-2 focus:ring-color-primary"
            />
            <p className="text-xs text-color-text-secondary mt-1">Maximum 500 characters</p>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-color-primary text-white py-2 rounded-lg hover:bg-color-primary-dark disabled:opacity-50 font-semibold"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              className="flex-1 border border-color-border text-color-text py-2 rounded-lg hover:bg-color-surface"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* Security Settings */}
      <div className="bg-color-background border border-color-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-color-text mb-6">Security</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-color-border">
            <div>
              <p className="font-semibold text-color-text">Password</p>
              <p className="text-sm text-color-text-secondary">Last changed 3 months ago</p>
            </div>
            <button className="text-color-primary hover:text-color-primary-dark font-semibold text-sm">Change</button>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-semibold text-color-text">Two-Factor Authentication</p>
              <p className="text-sm text-color-text-secondary">Add extra security to your account</p>
            </div>
            <button className="text-color-primary hover:text-color-primary-dark font-semibold text-sm">Enable</button>
          </div>
        </div>
      </div>

      {/* Account Settings */}
      <div className="bg-color-background border border-color-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-color-text mb-6">Account</h2>

        <button className="w-full px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-semibold text-sm">
          Delete Account
        </button>
        <p className="text-xs text-color-text-secondary mt-2">
          Once you delete your account, there is no going back. Please be certain.
        </p>
      </div>
    </div>
  )
}
