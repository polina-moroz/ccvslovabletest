'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User, Edit2, Save } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [editMode, setEditMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<any>({})

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('profiles')
        .select('*, pl_schools(schools(name))')
        .eq('id', user.id)
        .single()
      if (data) {
        setProfile(data)
        setForm(data)
      }
      setLoading(false)
    }
    load()
  }, [])

  async function handleSave() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      first_name: form.first_name,
      last_name: form.last_name,
      phone: form.phone,
      secondary_phone: form.secondary_phone,
    })
    if (error) {
      toast.error('Failed to save')
      return
    }
    toast.success('Profile updated')
    setProfile(form)
    setEditMode(false)
  }

  if (loading) return <div className="p-6">Loading...</div>

  const schools =
    profile?.pl_schools?.map((ps: any) => ps.schools?.name).filter(Boolean) || []
  const initials =
    `${profile?.first_name?.[0] || ''}${profile?.last_name?.[0] || ''}`.toUpperCase()

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Profile</h1>
        <button
          onClick={() => (editMode ? handleSave() : setEditMode(true))}
          className="btn-primary flex items-center gap-2"
        >
          {editMode ? (
            <>
              <Save size={16} /> Save
            </>
          ) : (
            <>
              <Edit2 size={16} /> Edit
            </>
          )}
        </button>
      </div>
      <div className="card p-6">
        <div className="flex items-center gap-5 mb-8">
          <div className="w-20 h-20 bg-blue-700 rounded-full flex items-center justify-center overflow-hidden">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Avatar"
                className="w-20 h-20 rounded-full object-cover"
              />
            ) : (
              <span className="text-white text-2xl font-bold">
                {initials || <User size={32} />}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold">
              {profile?.first_name} {profile?.last_name}
            </h2>
            <p className="text-gray-500">Program Leader</p>
            <span className="badge badge-green mt-1 inline-block">Active</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">First Name</label>
            {editMode ? (
              <input
                type="text"
                value={form.first_name || ''}
                onChange={e => setForm((p: any) => ({ ...p, first_name: e.target.value }))}
              />
            ) : (
              <p className="text-sm">{profile?.first_name || '—'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Last Name</label>
            {editMode ? (
              <input
                type="text"
                value={form.last_name || ''}
                onChange={e => setForm((p: any) => ({ ...p, last_name: e.target.value }))}
              />
            ) : (
              <p className="text-sm">{profile?.last_name || '—'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
            <p className="text-sm">{profile?.email || '—'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Primary Phone</label>
            {editMode ? (
              <input
                type="text"
                value={form.phone || ''}
                onChange={e => setForm((p: any) => ({ ...p, phone: e.target.value }))}
              />
            ) : (
              <p className="text-sm">{profile?.phone || '—'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">
              Secondary Phone
            </label>
            {editMode ? (
              <input
                type="text"
                value={form.secondary_phone || ''}
                onChange={e =>
                  setForm((p: any) => ({ ...p, secondary_phone: e.target.value }))
                }
              />
            ) : (
              <p className="text-sm">{profile?.secondary_phone || '—'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Schools</label>
            <div className="flex flex-wrap gap-1">
              {schools.length > 0 ? (
                schools.map((s: string) => (
                  <span key={s} className="badge badge-blue">
                    {s}
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-400">No schools assigned</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
