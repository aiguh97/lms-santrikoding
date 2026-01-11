"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getAuthHeader } from "@/lib/auth"
import { loadMidtransScript, payWithMidtrans } from "@/lib/midtrans"
import { ShoppingCart, Check } from "lucide-react"

interface Course {
  id: number
  title: string
  description: string
  thumbnail: string
  price: number
  level: string
}

export default function PurchaseCoursePage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id as string

  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    loadMidtransScript()
    fetchCourse()
  }, [courseId])

  const fetchCourse = async () => {
    try {
      const headers = getAuthHeader()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses/${courseId}`, {
        headers: headers as Record<string, string>,
      })

      if (response.ok) {
        const data = await response.json()
        setCourse(data)
      }
    } catch (error) {
      console.error("Failed to fetch course:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async () => {
    if (!course) return

    setProcessing(true)

    try {
      const headers = getAuthHeader()

      // Create transaction
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/transactions/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(headers as Record<string, string>),
        },
        body: JSON.stringify({ courseId: course.id }),
      })

      if (response.ok) {
        const data = await response.json()

        // Open Midtrans payment
        await payWithMidtrans(data.token)

        // Check payment status after delay
        setTimeout(async () => {
          const enrollResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/enrollments/enroll`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(headers as Record<string, string>),
            },
            body: JSON.stringify({ courseId: course.id }),
          })

          if (enrollResponse.ok) {
            router.push(`/dashboard/courses/${courseId}`)
          }
        }, 2000)
      }
    } catch (error) {
      console.error("Payment error:", error)
      alert("Payment failed. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!course) {
    return <div className="text-center py-12">Course not found</div>
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Course Summary */}
        <div className="bg-color-background border border-color-border rounded-xl p-6">
          <div className="bg-gradient-to-r from-color-primary/20 to-color-primary/10 h-32 rounded-lg mb-4"></div>

          <h2 className="text-2xl font-bold text-color-text mb-2">{course.title}</h2>
          <p className="text-color-text-secondary mb-4">{course.description}</p>

          <div className="space-y-2 py-4 border-t border-b border-color-border text-sm">
            <div className="flex justify-between">
              <span className="text-color-text-secondary">Level</span>
              <span className="font-semibold text-color-text capitalize">{course.level}</span>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-color-text-secondary">Price</span>
              <span className="text-2xl font-bold text-color-primary">Rp {course.price.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Payment Section */}
        <div className="bg-color-background border border-color-border rounded-xl p-6">
          <h3 className="text-xl font-bold text-color-text mb-6">Complete Your Purchase</h3>

          {/* Order Summary */}
          <div className="bg-color-surface rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-color-text mb-3">Order Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-color-text-secondary">Course Price</span>
                <span className="text-color-text">Rp {course.price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-color-text-secondary">Tax</span>
                <span className="text-color-text">Rp 0</span>
              </div>
              <div className="flex justify-between border-t border-color-border pt-2 mt-2">
                <span className="font-semibold text-color-text">Total</span>
                <span className="font-bold text-color-primary text-lg">Rp {course.price.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="bg-color-primary/10 rounded-lg p-4 mb-6 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Check size={18} className="text-color-primary" />
              <span className="text-color-text">Lifetime access to course materials</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check size={18} className="text-color-primary" />
              <span className="text-color-text">Certificate upon completion</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check size={18} className="text-color-primary" />
              <span className="text-color-text">Access to live quizzes</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="mb-6">
            <p className="text-sm text-color-text-secondary mb-3">Payment Methods Available:</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-color-text-secondary">
              <div className="border border-color-border rounded p-2 text-center">💳 Credit Card</div>
              <div className="border border-color-border rounded p-2 text-center">🏦 Bank Transfer</div>
              <div className="border border-color-border rounded p-2 text-center">📱 GCash/eWallet</div>
              <div className="border border-color-border rounded p-2 text-center">🎯 QRIS</div>
            </div>
          </div>

          {/* Purchase Button */}
          <button
            onClick={handlePurchase}
            disabled={processing}
            className="w-full bg-color-primary text-white py-3 rounded-lg hover:bg-color-primary-dark disabled:opacity-50 font-bold flex items-center justify-center gap-2"
          >
            <ShoppingCart size={20} />
            {processing ? "Processing..." : "Proceed to Payment"}
          </button>

          <p className="text-xs text-color-text-secondary text-center mt-4">
            Your payment is secured by Midtrans. We accept all major payment methods.
          </p>
        </div>
      </div>

      {/* Security Info */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h4 className="font-semibold text-blue-900 mb-2">Secure Payment</h4>
        <p className="text-sm text-blue-800">
          All payments are processed securely through Midtrans, a leading Indonesian payment gateway. Your payment
          information is encrypted and protected.
        </p>
      </div>
    </div>
  )
}
