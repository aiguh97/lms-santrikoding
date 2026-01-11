const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export interface Transaction {
  id: number
  orderId: string
  amount: number
  status: "pending" | "completed" | "failed" | "cancelled"
  created_at: string
}

export const createTransaction = async (courseId: number, token: string) => {
  const response = await fetch(`${API_URL}/transactions/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ courseId }),
  })

  if (!response.ok) {
    throw new Error("Failed to create transaction")
  }

  return response.json()
}

export const getTransactionStatus = async (transactionId: string, token: string) => {
  const response = await fetch(`${API_URL}/transactions/${transactionId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error("Failed to get transaction status")
  }

  return response.json()
}

export const handlePaymentNotification = async (notification: any) => {
  // This is called from the backend webhook
  const response = await fetch(`${API_URL}/transactions/notification`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(notification),
  })

  return response.ok
}
