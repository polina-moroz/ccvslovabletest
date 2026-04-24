'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { format, parseISO, isToday } from 'date-fns'
import { Plus, X, Play, CheckCircle, Edit } from 'lucide-react'
import toast from 'react-hot-toast'

export default function VisitsPage() {
  const supabase = createClient()
  const [tab, setTab] = useState<'today' | 'upcoming'>('today')
  const [visits, setVisits] = useState<any[]>([])
  const [schools, setSchools] = useState<any[]>([])
  const [facilitators, setFacilitators] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({
    school_id: '',
    visit_date: '',
    visit_time: '',
    facilitator_ids: [] as string[],
  })

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    const today = new Date().toISOString().split('T')[0]
    const [visRes, schRes, facRes] = await Promise.all([
      supabase
        .from('school_visits')
        .select(
          '*, schools(name), visit_facilitators(facilitator_id, status, facilitators(first_name,last_name))'
        )
        .gte('visit_date', today)
        .order('visit_date'),
      supabase.from('schools').select('id,name').order('name'),
      supabase.from('facilitators').select('id,first_name,last_name,school_id').eq('status', 'active'),
    ])
    setVisits(visRes.data || [])
    setSchools(schRes.data || [])
    setFacilitators(facRes.data || [])
    setLoading(false)
  }

  const todayVisits = visits.filter(v => isToday(parseISO(v.visit_date)))
  const upcomingVisits = visits.filter(
    v => !isToday(parseISO(v.visit_date)) && v.status !== 'completed'
  )

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const { data: visit, error } = await supabase
      .from('school_visits')
      .insert({
        school_id: form.school_id,
        visit_date: form.visit_date,
        visit_time: form.visit_time,
        status: 'upcoming',
      })
      .select()
      .single()
    if (error || !visit) {
      toast.error('Failed to create visit')
      return
    }
    if (form.facilitator_ids.length > 0) {
      await supabase.from('visit_facilitators').insert(
        form.facilitator_ids.map(fid => ({
          visit_id: visit.id,
          facilitator_id: fid,
          status: 'pending',
        }))
      )
    }
    toast.success('Visit created!')
    setShowCreate(false)
    setForm({ school_id: '', visit_date: '', visit_time: '', facilitator_ids: [] })
    fetchData()
  }

  async function startVisit(visitId: string) {
    await supabase
      .from('school_visits')
      .update({
        status: 'in_progress',
        started_at: new Date().toISOString(),
        start_auth_method: 'password',
      })
      .eq('id', visitId)
    toast.success('Visit started')
    fetchData()
  }

  async function completeVisit(visitId: string) {
    await supabase
      .from('school_visits')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', visitId)
    toast.success('Visit completed')
    fetchData()
  }

  const schoolFacilitators = facilitators.filter(f => f.school_id === form.school_id)

  function toggleFacilitator(fid: string) {
    setForm(prev => ({
      ...prev,
      facilitator_ids: prev.facilitator_ids.includes(fid)
        ? prev.facilitator_ids.filter(x => x !== fid)
        : [...prev.facilitator_ids, fid],
    }))
  }

  function VisitRow({ visit }: { visit: any }) {
    const facList = visit.visit_facilitators || []
    const allChecked = facList.length > 0 && facList.every((vf: any) => vf.status === 'checked')
    return (
      <tr className="border-b border-gray-100 hover:bg-gray-50">
        <td className="px-4 py-3 text-xs">
          {format(parseISO(visit.visit_date), 'dd MMM yyyy')}
        </td>
        <td className="px-4 py-3 text-xs">{visit.visit_time?.slice(0, 5) || '—'}</td>
        <td className="px-4 py-3 font-medium">{visit.schools?.name}</td>
        <td className="px-4 py-3">
          <div className="flex flex-wrap gap-1">
            {facList.slice(0, 3).map((vf: any) => (
              <span
                key={vf.facilitator_id}
                className="text-xs bg-gray-100 px-2 py-0.5 rounded-full"
              >
                {vf.facilitators?.first_name}
              </span>
            ))}
            {facList.length > 3 && (
              <span className="text-xs text-gray-500">+{facList.length - 3}</span>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          <span
            className={cn(
              'badge',
              visit.status === 'completed'
                ? 'badge-green'
                : visit.status === 'in_progress'
                  ? 'badge-blue'
                  : 'badge-gray'
            )}
          >
            {visit.status}
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex gap-2">
            <button className="btn-secondary text-xs px-2 py-1 flex items-center gap-1">
              <Edit size={12} /> Edit
            </button>
            {visit.status !== 'completed' && (
              <button
                onClick={() => startVisit(visit.id)}
                className="btn-primary text-xs px-2 py-1 flex items-center gap-1"
              >
                <Play size={12} /> Start
              </button>
            )}
            {tab === 'today' && visit.status === 'in_progress' && (
              <button
                onClick={() => completeVisit(visit.id)}
                disabled={!allChecked}
                className={cn(
                  'text-xs px-2 py-1 rounded-lg flex items-center gap-1',
                  allChecked
                    ? 'btn-primary bg-green-600 hover:bg-green-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                )}
              >
                <CheckCircle size={12} /> Complete
              </button>
            )}
          </div>
        </td>
      </tr>
    )
  }

  const displayVisits = tab === 'today' ? todayVisits : upcomingVisits

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Side Visits</h1>
          <p className="text-sm text-gray-500">Manage school visits and observations</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Create New Visit
        </button>
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(['today', 'upcoming'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-md transition-colors capitalize',
              tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600'
            )}
          >
            {t === 'today' ? "Today's Visits" : 'Upcoming Visits'}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Time</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">School</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Facilitators</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : displayVisits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No visits found
                  </td>
                </tr>
              ) : (
                displayVisits.map(v => <VisitRow key={v.id} visit={v} />)
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">Create New Visit</h3>
              <button onClick={() => setShowCreate(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">School *</label>
                <select
                  required
                  value={form.school_id}
                  onChange={e =>
                    setForm(p => ({ ...p, school_id: e.target.value, facilitator_ids: [] }))
                  }
                >
                  <option value="">Select School</option>
                  {schools.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={form.visit_date}
                    onChange={e => setForm(p => ({ ...p, visit_date: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Time</label>
                  <input
                    type="time"
                    value={form.visit_time}
                    onChange={e => setForm(p => ({ ...p, visit_time: e.target.value }))}
                  />
                </div>
              </div>
              {form.school_id && schoolFacilitators.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-2">Select Facilitators</label>
                  <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-2">
                    {schoolFacilitators.map(f => (
                      <label
                        key={f.id}
                        className="flex items-center gap-2 cursor-pointer p-1 hover:bg-gray-50 rounded"
                      >
                        <input
                          type="checkbox"
                          checked={form.facilitator_ids.includes(f.id)}
                          onChange={() => toggleFacilitator(f.id)}
                        />
                        <span className="text-sm">
                          {f.first_name} {f.last_name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Visit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
