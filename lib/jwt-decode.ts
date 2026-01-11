export const decodeJwt = (token: string) => {
  try {
    const parts = token.split(".")
    const decoded = JSON.parse(atob(parts[1]))
    return decoded
  } catch (error) {
    return null
  }
}
