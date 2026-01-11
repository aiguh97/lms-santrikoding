const pool = require("../config/database")

class Transaction {
  static async create(userId, courseId, amount) {
    const [result] = await pool.query(
      "INSERT INTO transactions (user_id, course_id, amount, status) VALUES (?, ?, ?, ?)",
      [userId, courseId, amount, "pending"],
    )
    return { id: result.insertId, userId, courseId, amount, status: "pending" }
  }

  static async findById(id) {
    const [transactions] = await pool.query("SELECT * FROM transactions WHERE id = ?", [id])
    return transactions[0]
  }

  static async updateByMidtransId(midtransId, status, paymentMethod) {
    const [result] = await pool.query(
      "UPDATE transactions SET status = ?, payment_method = ? WHERE midtrans_transaction_id = ?",
      [status, paymentMethod, midtransId],
    )
    return result.affectedRows > 0
  }

  static async updateMidtransId(transactionId, midtransId) {
    await pool.query("UPDATE transactions SET midtrans_transaction_id = ? WHERE id = ?", [midtransId, transactionId])
  }

  static async getByMidtransId(midtransId) {
    const [transactions] = await pool.query("SELECT * FROM transactions WHERE midtrans_transaction_id = ?", [
      midtransId,
    ])
    return transactions[0]
  }

  static async getUserTransactions(userId) {
    const [transactions] = await pool.query(
      "SELECT t.*, c.title as course_title FROM transactions t JOIN courses c ON t.course_id = c.id WHERE t.user_id = ? ORDER BY t.created_at DESC",
      [userId],
    )
    return transactions
  }
}

module.exports = Transaction
