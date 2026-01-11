"use client"

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Santrikoding Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-8 bg-black rounded flex items-center justify-center">
              <span className="text-white text-sm font-bold">SK</span>
            </div>
            <h1 className="text-2xl font-bold text-black">SANTRIKODING</h1>
          </div>
        </div>

        {/* White Card Container */}
        <div className="bg-white rounded-lg shadow-lg p-8">{children}</div>
      </div>
    </div>
  )
}
