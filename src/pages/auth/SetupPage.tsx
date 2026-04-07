import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, getErrorMessage, setToken } from '../../api/client'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'

/** POST /auth/register — only works when database has zero users */
export function SetupPage() {
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-slate-950 px-4">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Bootstrap</h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Create the first administrator. Disabled after the first user exists.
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
                const { data: body } = await api.post<{
                  data?: { token?: string }
                }>('/auth/register', { name, email, password })
                const token = body?.data?.token
                if (token) setToken(token)
                nav('/', { replace: true })
              } catch (ex) {
                setErr(getErrorMessage(ex))
              } finally {
                setPending(false)
              }
            }}
          >
            <Input
              label="Full name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password (min 8 characters)"
              type="password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? 'Creating…' : 'Create admin & continue'}
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">
            <Link to="/login" className="text-teal-400 hover:text-teal-300">
              Back to login
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  )
}
