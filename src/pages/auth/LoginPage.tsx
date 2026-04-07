import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { getErrorMessage } from '../../api/client'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'

export function LoginPage() {
  const { login, user } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (user) nav('/', { replace: true })
  }, [user, nav])

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-slate-950 px-4">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl font-bold text-white">ACC ERP</h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in with your workspace account
        </p>
      </div>

      <Card className="w-full max-w-md border-slate-800">
        <CardBody>
          {err ? (
            <Alert type="error" className="mb-6">
              {err}
            </Alert>
          ) : null}
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault()
              setErr(null)
              setPending(true)
              try {
                await login(email, password)
                nav('/', { replace: true })
              } catch (ex) {
                setErr(getErrorMessage(ex))
              } finally {
                setPending(false)
              }
            }}
          >
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">
            First time?{' '}
            <Link
              to="/setup"
              className="text-teal-400 hover:text-teal-300"
            >
              Create administrator
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  )
}
