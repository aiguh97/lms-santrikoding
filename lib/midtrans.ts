declare global {
  interface Window {
    snap: any
  }
}

export const loadMidtransScript = () => {
  const script = document.createElement("script")
  script.src = "https://app.sandbox.midtrans.com/snap/snap.js"
  script.setAttribute("data-client-key", process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "")
  script.async = true
  document.body.appendChild(script)
}

export const payWithMidtrans = (token: string) => {
  if (typeof window !== "undefined" && window.snap) {
    window.snap.pay(token, {
      onSuccess: (result: any) => {
        console.log("Payment success:", result)
        // Handle success
        return result
      },
      onPending: (result: any) => {
        console.log("Payment pending:", result)
      },
      onError: (result: any) => {
        console.log("Payment error:", result)
        throw new Error("Payment failed")
      },
      onClose: () => {
        console.log("Payment popup closed")
      },
    })
  }
}
