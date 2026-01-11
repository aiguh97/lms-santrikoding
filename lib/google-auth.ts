export const initializeGoogleAuth = () => {
  if (typeof window !== "undefined" && !window.google) {
    const script = document.createElement("script")
    script.src = "https://accounts.google.com/gsi/client"
    script.async = true
    document.body.appendChild(script)
  }
}

export const loadGoogleSignInButton = (elementId: string, onSuccess: (credentialResponse: any) => void) => {
  if (typeof window !== "undefined" && window.google) {
    window.google.accounts.id.initialize({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
      callback: onSuccess,
    })

    window.google.accounts.id.renderButton(document.getElementById(elementId), {
      theme: "outline",
      size: "large",
      width: "100%",
    })
  }
}

declare global {
  interface Window {
    google: any
  }
}
