import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api, getErrorMessage, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import type { Category } from '../../types'
import { Plus } from 'lucide-react'

export function CategoriesPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const list = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories?sort=name&limit=200')
      return unwrapList<Category>(data)
    },
  })

  const create = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/categories', { name, description })
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] })
      setOpen(false)
      setName('')
      setDescription('')
      setErr(null)
    },
    onError: (e) => setErr(getErrorMessage(e)),
  })

  return (
    <>
      <PageHeader
        title="Categories"
        description="Product grouping. Referenced by name when creating products."
        actions={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Add category
          </Button>
        }
      />

      {err ? (
        <Alert className="mb-6" type="error">
          {err}
        </Alert>
      ) : null}

      {open ? (
        <Card className="mb-8">
          <CardBody>
            <form
              className="grid gap-4 sm:max-w-md"
              onSubmit={(e) => {
                e.preventDefault()
                setErr(null)
                create.mutate()
              }}
            >
              <Input
                label="Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={create.isPending}>
                  {create.isPending ? 'Saving…' : 'Save'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardBody className="p-0">
          {list.isPending ? (
            <div className="flex justify-center py-16">
              <Spinner className="size-8" />
            </div>
          ) : (
            <ul className="divide-y divide-slate-800">
              {list.data?.map((c) => (
                <li
                  key={c._id}
                  className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-medium text-white">{c.name}</span>
                  <span className="text-sm text-slate-500">
                    {c.description ?? '—'}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {(list.data?.length ?? 0) === 0 && !list.isPending ? (
            <p className="py-12 text-center text-slate-500">No categories.</p>
          ) : null}
        </CardBody>
      </Card>
    </>
  )
}
