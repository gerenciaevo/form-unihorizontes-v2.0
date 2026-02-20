// Simple admin authentication
// In production, use a proper authentication system

const ADMIN_PASSWORD = "admin123" // Change this to a secure password

export function validateAdminPassword(password: string): boolean {
  return password === ADMIN_PASSWORD
}

export function setAdminSession(): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("adminSession", JSON.stringify({ authenticated: true, timestamp: Date.now() }))
  }
}

export function getAdminSession(): boolean {
  if (typeof window === "undefined") return false
  const session = localStorage.getItem("adminSession")
  if (!session) return false
  try {
    const parsed = JSON.parse(session)
    return parsed.authenticated === true
  } catch {
    return false
  }
}

export function clearAdminSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("adminSession")
  }
}
