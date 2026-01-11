const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5003/api"

export interface User {
  id: number
  fullName: string
  email: string
  role: "user" | "admin"
  profilePicture?: string
}

export interface AuthResponse {
  token: string
  user: User
}

export const saveToken = (token: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("auth_token", token)
  }
}

export const getToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("auth_token")
  }
  return null
}

export const removeToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token")
  }
}

export const register = async (
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string,
): Promise<{ message: string; userId: number }> => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName, email, password, confirmPassword }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Registration failed")
  }

  return response.json()
}

export const login = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })

  const json = await response.json()

  if (!response.ok) {
    throw new Error(json.message || "Login failed")
  }

  const { token, user } = json.data

  saveToken(token)
  return { token, user }
}




export const googleLogin = async (
  googleId: string,
  email: string,
  fullName: string,
  profilePicture: string,
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ googleId, email, fullName, profilePicture }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Google login failed")
  }

  const data = await response.json()
  saveToken(data.token)
  return data
}

export const getCurrentUser = async (): Promise<User> => {
  const token = getToken()
  if (!token) throw new Error("No token")

  const response = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    throw new Error("Failed to fetch user")
  }

  return response.json()
}

export const logout = async (): Promise<void> => {
  const token = getToken()
  if (token) {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch (error) {
      console.error("Logout error:", error)
    }
  }
  removeToken()
}

export const getAuthHeader = () => {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}
