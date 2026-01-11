// lib/auth.js
export const saveToken = (token, remember) => {
  if (remember) localStorage.setItem("token", token)
  else sessionStorage.setItem("token", token)
}

export const getToken = () => localStorage.getItem("token") || sessionStorage.getItem("token")

export const logout = () => {
  localStorage.removeItem("token")
  sessionStorage.removeItem("token")
}

// Ambil data user dari backend
export const getCurrentUser = async () => {
  const token = getToken()
  if (!token) throw new Error("No token")

  const res = await fetch("http://localhost:5003/api/users/profile", {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) throw new Error("Unauthorized")

  const data = await res.json()
  if (!data.success) throw new Error(data.message || "Failed to fetch user")

  return data.data
}
