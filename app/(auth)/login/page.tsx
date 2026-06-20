import { LoginForm } from "@/components/login-form"

type Props = {
  searchParams: Promise<{ returnUrl?: string }>
}

export default async function LoginPage({ searchParams }: Props) {
  const { returnUrl } = await searchParams
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <LoginForm returnUrl={returnUrl} />
      </div>
    </div>
  )
}
