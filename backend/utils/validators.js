const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const validatePassword = (password) => {
  return password && password.length >= 6
}

const validateFields = (fields) => {
  for (const [key, value] of Object.entries(fields)) {
    if (!value || (typeof value === "string" && value.trim() === "")) {
      return { isValid: false, missingField: key }
    }
  }
  return { isValid: true }
}

module.exports = { validateEmail, validatePassword, validateFields }
