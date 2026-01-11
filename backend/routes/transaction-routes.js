const express = require("express")
const TransactionController = require("../controllers/TransactionController")
const { verifyToken } = require("../middleware/auth")

const router = express.Router()

router.post("/create", verifyToken, TransactionController.createTransaction)
router.post("/notification", TransactionController.handleNotification)
router.get("/:id", verifyToken, TransactionController.getTransactionStatus)
router.get("/", verifyToken, TransactionController.getUserTransactions)

module.exports = router
