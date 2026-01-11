import express from "express"
import { pool } from "../server.js"
import { verifyToken } from "../middleware/auth.js"
import midtransClient from "midtrans-client"

const router = express.Router()

// Initialize Midtrans
const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
})

// Create transaction
router.post("/create", verifyToken, async (req, res) => {
  try {
    const { courseId } = req.body

    const connection = await pool.getConnection()

    // Get course details
    const [courses] = await connection.query("SELECT * FROM courses WHERE id = ?", [courseId])

    if (courses.length === 0) {
      await connection.release()
      return res.status(404).json({ error: "Course not found" })
    }

    const course = courses[0]

    // Get user details
    const [users] = await connection.query("SELECT * FROM users WHERE id = ?", [req.userId])
    const user = users[0]

    // Create transaction record
    const [transResult] = await connection.query(
      "INSERT INTO transactions (user_id, course_id, amount, status) VALUES (?, ?, ?, ?)",
      [req.userId, courseId, course.price, "pending"],
    )

    const orderId = `ORDER-${req.userId}-${transResult.insertId}`

    // Create Midtrans transaction
    const transaction = await snap.createTransaction({
      transaction_details: {
        order_id: orderId,
        gross_amount: Math.round(course.price),
      },
      customer_details: {
        first_name: user.full_name,
        email: user.email,
        phone: user.phone,
      },
      item_details: [
        {
          id: courseId,
          price: Math.round(course.price),
          quantity: 1,
          name: course.title,
        },
      ],
    })

    // Store transaction ID
    await connection.query("UPDATE transactions SET midtrans_transaction_id = ? WHERE id = ?", [
      transaction.transaction_id,
      transResult.insertId,
    ])

    await connection.release()

    res.json({
      transactionId: transResult.insertId,
      orderId,
      token: transaction.token,
      redirectUrl: transaction.redirect_url,
    })
  } catch (error) {
    console.error("Create transaction error:", error)
    res.status(500).json({ error: "Failed to create transaction" })
  }
})

// Handle payment notification from Midtrans
router.post("/notification", async (req, res) => {
  try {
    const notification = req.body

    const connection = await pool.getConnection()

    // Get transaction
    const [transactions] = await connection.query("SELECT * FROM transactions WHERE midtrans_transaction_id = ?", [
      notification.transaction_id,
    ])

    if (transactions.length > 0) {
      const transaction = transactions[0]
      let status = "pending"

      if (notification.transaction_status === "capture" || notification.transaction_status === "settlement") {
        status = "completed"

        // Auto-enroll user in course
        await connection.query("INSERT IGNORE INTO enrollments (user_id, course_id, status) VALUES (?, ?, ?)", [
          transaction.user_id,
          transaction.course_id,
          "active",
        ])
      } else if (
        notification.transaction_status === "deny" ||
        notification.transaction_status === "expire" ||
        notification.transaction_status === "cancel"
      ) {
        status = "failed"
      }

      // Update transaction status
      await connection.query("UPDATE transactions SET status = ?, payment_method = ? WHERE id = ?", [
        status,
        notification.payment_type,
        transaction.id,
      ])
    }

    await connection.release()

    res.json({ message: "Notification processed" })
  } catch (error) {
    console.error("Notification error:", error)
    res.status(500).json({ error: "Failed to process notification" })
  }
})

export default router
