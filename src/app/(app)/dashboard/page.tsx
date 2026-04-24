'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import { AlertTriangle, X, Eye } from 'lucide-react'
import { cn } from '@/lib/utils'

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  lesson_start_face_scan: { label: 'Face Scan Start', cls: 'badge-blue' },
  lesson_start_password: { label: 'Password Start', cls: 'badge-yellow' },
  lesson_end_face_scan: { label: 'Face Scan End', cls: 'badge-green' },
  lesson_end_password: { label: 'Password End', cls: 'badge-green' },
  lesson_end_system: { label: 'System Ended', cls: 'badge-purple' },
  not_started: { label: 'Not Started', cls: 'badge-gray' },
}

type Session = {
  id: string
  facilitator_id: string
  facilitator_email: string
  facilitator_name: string
  school_id: string
  school_name: string
  grade: string
  status: string
  login_at: string | null
  logout_at: string | null
  lesson_length: number | null
  password_logins_30d: number
}

type Alert = { id: string; description: string; alert_type: string }

export default function DashboardPage() {
  const supabase = createClient()
  const [sessions, setSessions] = useState<Session[]>([])
  const [schools, setSchools] = useState<{ id: string; name: string }[]>([])
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)

  // Table 1 filters
  const [t1School, setT1School] = useState('all')
  const [t1Status, setT1Status] = useState('all')

  // Table 2 filters
  const [t2School, setT2School] = useState<string[]>([])
  const [t2Status, setT2Status] = useState('all')
  const [t2From, setT2From] = useState('')
  const [t2To, setT2To] = useState('')

  useEffect(() => {
    fetchData()
    // Realtime subscription
    const channel = supabase
      .channel('lesson_sessions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lesson_sessions' }, () => fetchData())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchData() {
    setLoading(true)
    const today = new Date().toISOString().split('T')[0]

    const [sessionsRes, schoolsRes, alertsRes] = await Promise.all([
      supabase
        .from('lesson_sessions')
        .select(`id, facilitator_id, school_id, grade, status, login_at, logout_at, lesson_date,
          facilitators(email, first_name, last_name),
          schools(name)`)
        .eq('lesson_date', today)
        .order('login_at', { ascending: false }),
      supabase.from('schools').select('id, name').order('name'),
      supabase.from('alerts').select('id, description, alert_type').eq('is_read', false).limit(5),
    ])

    // Get password login counts per facilitator for last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const { data: pwdLogins } = await supabase
      .from('lesson_sessions')
      .select('facilitator_id')
      .eq('start_auth_method', 'password')
      .gte('lesson_date', thirtyDaysAgo)

    const pwdCountMap: Record<string, number> = {}
    pwdLogins?.forEach(r => {
      pwdCountMap[r.facilitator_id] = (pwdCountMap[r.facilitator_id] || 0) + 1
    })

    const mappedSessions: Session[] = (sessionsRes.data || []).map((s: any) => {
      const loginMs = s.login_at ? new Date(s.login_at).getTime() : null
      const logoutMs = s.logout_at ? new Date(s.logout_at).getTime() : null
      const length = loginMs && logoutMs ? Math.round((logoutMs - loginMs) / 60000) : null
      return {
        id: s.id,
        facilitator_id: s.facilitator_id,
        facilitator_email: s.facilitators?.email || '',
        facilitator_name: `${s.facilitators?.first_name || ''} ${s.facilitators?.last_name || ''}`.trim(),
        school_id: s.school_id,
        school_name: s.schools?.name || '',
        grade: s.grade || '',
        status: s.status,
        login_at: s.login_at,
        logout_at: s.logout_at,
        lesson_length: length,
        password_logins_30d: pwdCountMap[s.facilitator_id] || 0,
      }
    })

    setSessions(mappedSessions)
    setSchools(schoolsRes.data || [])
    setAlerts(alertsRes.data || [])
    setLoading(false)
  }

  async function dismissAlert(id: string) {
    await supabase.from('alerts').update({ is_read: true }).eq('id', id)
    setAlerts(prev => prev.filter(a => a.id !== id))
  }

  // Table 1: only active lessons
  const t1ActiveStatuses = ['lesson_start_face_scan', 'lesson_start_password', 'not_started']
  const t1Data = sessions.filter(s => {
    if (!t1ActiveStatuses.includes(s.status)) return false
    if (t1School !== 'all' && s.school_id !== t1School) return false
    if (t1Status !== 'all' && s.status !== t1Status) return false
    return true
  })

  // Table 2: all sessions with additional filters
  const t2Data = sessions.filter(s => {
    if (t2School.length > 0 && !t2School.includes(s.school_id)) return false
    if (t2Status !== 'all' && s.status !== t2Status) return false
    if (t2From && s.login_at && s.login_at < t2From) return false
    if (t2To && s.login_at && s.login_at > t2To) return false
    return true
  })

  function getRowClass(pwdCount: number) {
    if (pwdCount > 10) return 'table-row-red'
    if (pwdCount >= 5) return 'table-row-yellow'
    return ''
  }

  function formatTime(ts: string | null) {
    if (!ts) return '—'
    return format(new Date(ts), 'HH:mm')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">{format(new Date(), 'EEEE, d MMMM yyyy')} — South Africa Time</p>
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map(alert => (
            <div key={alert.id} className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
              <AlertTriangle size={16} className="text-amber-600 shrink-0" />
              <span className="text-sm text-amber-800 flex-1">{alert.description}</span>
              <button onClick={() => dismissAlert(alert.id)}><X size={16} className="text-amber-600" /></button>
            </div>
          ))}
        </div>
      )}

      {/* Table 1 */}
      <div className="card">
        <div className="p-5 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Facilitators Currently on a Lesson</h2>
        </div>
        <div className="p-4 border-b border-gray-100 flex gap-3 flex-wrap">
          <select value={t1School} onChange={e => setT1School(e.target.value)} className="w-auto">
            <option value="all">All Schools</option>
            {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={t1Status} onChange={e => setT1Status(e.target.value)} className="w-auto">
            <option value="all">All Statuses</option>
            <option value="lesson_start_face_scan">Lesson start with Face Scan</option>
            <option value="lesson_start_password">Lesson start with Password</option>
            <option value="not_started">Not Started</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50 text-left">
              <th className="px-4 py-3 font-medium text-gray-600">ID</th>
              <th className="px-4 py-3 font-medium text-gray-600">Facilitator Email</th>
              <th className="px-4 py-3 font-medium text-gray-600">School Name</th>
              <th className="px-4 py-3 font-medium text-gray-600">Grade</th>
              <th className="px-4 py-3 font-medium text-gray-600">Status</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
              ) : t1Data.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No active lessons right now</td></tr>
              ) : t1Data.map((s, i) => (
                <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{i + 1}</td>
                  <td className="px-4 py-3">{s.facilitator_email}</td>
                  <td className="px-4 py-3">{s.school_name}</td>
                  <td className="px-4 py-3">{s.grade}</td>
                  <td className="px-4 py-3">
                    <span className={STATUS_LABELS[s.status]?.cls || 'badge-gray'}>
                      {STATUS_LABELS[s.status]?.label || s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Table 2 */}
      <div className="card">
        <div className="p-5 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Detailed Facilitators Session Details for the Current Day</h2>
        </div>
        <div className="p-4 border-b border-gray-100 flex gap-3 flex-wrap items-end">
          <div>
            <label className="block text-xs text-gray-500 mb-1">School</label>
            <select value={t2School[0] || 'all'} onChange={e => setT2School(e.target.value === 'all' ? [] : [e.target.value])} className="w-auto">
              <option value="all">All Schools</option>
              {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Status</label>
            <select value={t2Status} onChange={e => setT2Status(e.target.value)} className="w-auto">
              <option value="all">All Statuses</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">From</label>
            <input type="time" value={t2From} onChange={e => setT2From(e.target.value)} className="w-auto" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">To</label>
            <input type="time" value={t2To} onChange={e => setT2To(e.target.value)} className="w-auto" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50 text-left">
              <th className="px-4 py-3 font-medium text-gray-600">ID</th>
              <th className="px-4 py-3 font-medium text-gray-600">Facilitator</th>
              <th className="px-4 py-3 font-medium text-gray-600">Grade</th>
              <th className="px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="px-4 py-3 font-medium text-gray-600">Log In</th>
              <th className="px-4 py-3 font-medium text-gray-600">Log Out</th>
              <th className="px-4 py-3 font-medium text-gray-600">Lesson Length</th>
              <th className="px-4 py-3 font-medium text-gray-600">Action</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
              ) : t2Data.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">No sessions for today</td></tr>
              ) : t2Data.map((s, i) => (
                <tr key={s.id} className={cn('border-b border-gray-100', getRowClass(s.password_logins_30d))}>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{s.facilitator_name}</div>
                    <div className="text-xs text-gray-500">{s.facilitator_email}</div>
                  </td>
                  <td className="px-4 py-3">{s.grade}</td>
                  <td className="px-4 py-3">
                    <span className={STATUS_LABELS[s.status]?.cls || 'badge-gray'}>
                      {STATUS_LABELS[s.status]?.label || s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">{formatTime(s.login_at)}</td>
                  <td className="px-4 py-3">{formatTime(s.logout_at)}</td>
                  <td className="px-4 py-3">
                    {s.lesson_length !== null ? (
                      <span className={cn((s.lesson_length < 25 || s.lesson_length > 55) ? 'text-red-600 font-semibold' : '')}>
                        {s.lesson_length} min
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <button className="flex items-center gap-1 text-blue-700 hover:text-blue-800 text-xs font-medium">
                      <Eye size={14} /> View Visits
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
