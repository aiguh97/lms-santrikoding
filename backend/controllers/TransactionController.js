const Transaction = require("../models/Transaction")
const Course = require("../models/Course")
const User = require("../models/User")
const Enrollment = require("../models/Enrollment")
const { sendSuccess, sendError } = require("../utils/response")
const { asyncHandler } = require("../utils/error-handler")
const midtransClient = require("midtrans-client")

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_ENV === "production" ? true : false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
})

class TransactionController {
  static createTransaction = asyncHandler(async (req, res) => {
    const { courseId } = req.body

    if (!courseId) {
      return sendError(res, "courseId is required", 400)
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findByUserAndCourse(req.userId, courseId)
    if (existingEnrollment) {
      return sendError(res, "Already enrolled in this course", 400)
    }

    // Get course details
    const course = await Course.findById(courseId)
    if (!course) {
      return sendError(res, "Course not found", 404)
    }

    // Get user details
    const user = await User.findById(req.userId)

    // Create transaction record
    const transaction = await Transaction.create(req.userId, courseId, course.price)

    const orderId = `ORDER-${req.userId}-${transaction.id}-${Date.now()}`

    // Create Midtrans transaction
    const midtransTransaction = await snap.createTransaction({
      transaction_details: {
        order_id: orderId,
        gross_amount: Math.round(course.price),
      },
      customer_details: {
        first_name: user.full_name || "Customer",
        email: user.email,
        phone: user.phone || "",
      },
      item_details: [
        {
          id: courseId.toString(),
          price: Math.round(course.price),
          quantity: 1,
          name: course.title,
        },
      ],
    })

    // Store transaction ID
    await Transaction.updateMidtransId(transaction.id, midtransTransaction.transaction_id)

    sendSuccess(
      res,
      {
        transactionId: transaction.id,
        orderId,
        token: midtransTransaction.token,
        redirectUrl: midtransTransaction.redirect_url,
      },
      "Transaction created",
      201,
    )
  })

  static handleNotification = asyncHandler(async (req, res) => {
    const notification = req.body

    const transaction = await Transaction.getByMidtransId(notification.transaction_id)

    if (transaction) {
      let status = "pending"

      if (notification.transaction_status === "capture" || notification.transaction_status === "settlement") {
        status = "completed"

        // Auto-enroll user in course
        const existingEnrollment = await Enrollment.findByUserAndCourse(transaction.user_id, transaction.course_id)
        if (!existingEnrollment) {
          await Enrollment.create(transaction.user_id, transaction.course_id)
        }
      } else if (
        notification.transaction_status === "deny" ||
        notification.transaction_status === "expire" ||
        notification.transaction_status === "cancel"
      ) {
        status = "failed"
      }

      // Update transaction status
      await Transaction.updateByMidtransId(notification.transaction_id, status, notification.payment_type)
    }

    sendSuccess(res, {}, "Notification processed")
  })

  static getTransactionStatus = asyncHandler(async (req, res) => {
    const transaction = await Transaction.findById(req.params.id)

    if (!transaction || transaction.user_id !== req.userId) {
      return sendError(res, "Transaction not found", 404)
    }

    sendSuccess(res, transaction)
  })

  static getUserTransactions = asyncHandler(async (req, res) => {
    const transactions = await Transaction.getUserTransactions(req.userId)
    sendSuccess(res, transactions)
  })
}

module.exports = TransactionController
