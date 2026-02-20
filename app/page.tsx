import Link from "next/link"
import { EnrollmentForm } from "@/components/enrollment-form"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <main className="min-h-screen bg-background py-8 px-4 sm:py-12">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold">Inscrição</h1>
          <Link href="/admin/login">
            <Button variant="outline" size="sm">
              Admin
            </Button>
          </Link>
        </div>
        <EnrollmentForm />
      </div>
    </main>
  )
}
