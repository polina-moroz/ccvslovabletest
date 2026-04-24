'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { format, subDays, subWeeks, subMonths } from 'date-fns'
import { Info, Plus, Eye, Mail, Filter, ArrowUpDown, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const METRIC_INFO: Record<string, string> = {
  total_lessons:
    'Total number of completed lessons. Counted as the sum of all lesson-end events: face verification, password, and system timeout.',
  face_start: 'Number of sessions where the lesson was started via face scan.',
  pass_start: 'Number of sessions where the lesson was started via password.',
  avg_duration:
    "Average lesson duration in minutes. Calculated as the difference between each lesson's start and its end event, averaged across all lessons.",
  timeout_end:
    'Number of sessions where the lesson was automatically ended by the system (55 min after start).',
  face_end: 'Number of sessions where the lesson was ended via face scan.',
  pass_end: 'Number of sessions where the lesson was ended via password.',
  wrong_location: 'Number of geolocation failures detected during lesson actions.',
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type FacilitatorRow = {
  id: string
  email: string
  first_name: string
  last_name: string
  school_id: string
  school_name: string
  status: string
  start_date: string | null
  pl_name: string
  num_lessons: number
  password_logins: number
  avg_length: number | null
  last_activity: string | null
  password_logins_30d: number
}

type MetricData = {
  total_lessons: number
  face_start: number
  pass_start: number
  avg_duration: number
  timeout_end: number
  face_end: number
  pass_end: number
  wrong_location: number
}

type AddForm = {
  first_name: string
  last_name: string
  email: string
  phone: string
  school_id: string
  start_date: string
  pl_name: string
  province: string
  district: string
  city: string
  street: string
  zip: string
}

type RejectReasons = {
  no_image: boolean
  no_selfie: boolean
  no_docs: boolean
  custom: string
}

type PeriodOption = 'all' | '1d' | '1w' | '1m' | 'custom'

// ---------------------------------------------------------------------------
// MetricCard sub-component
// ---------------------------------------------------------------------------

function MetricCard({
  metricKey,
  label,
  value,
}: {
  metricKey: string
  label: string
  value: number
}) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs text-gray-500">{label}</p>
        <div className="relative group">
          <Info size={14} className="text-gray-400 cursor-help" />
          <div className="absolute right-0 bottom-6 w-56 bg-gray-900 text-white text-xs p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
            {METRIC_INFO[metricKey]}
          </div>
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function FacilitatorsPage() {
  const supabase = createClient()
  const router = useRouter()

  const [tab, setTab] = useState<'active' | 'inactive'>('active')
  const [facilitators, setFacilitators] = useState<FacilitatorRow[]>([])
  const [schools, setSchools] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [period, setPeriod] = useState<PeriodOption>('all')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [riskFilter, setRiskFilter] = useState('all')
  const [inactiveStatus, setInactiveStatus] = useState('all')

  // Metrics
  const [metrics, setMetrics] = useState<MetricData>({
    total_lessons: 0,
    face_start: 0,
    pass_start: 0,
    avg_duration: 0,
    timeout_end: 0,
    face_end: 0,
    pass_end: 0,
    wrong_location: 0,
  })

  // Modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectTarget, setRejectTarget] = useState<FacilitatorRow | null>(null)
  const [rejectReasons, setRejectReasons] = useState<RejectReasons>({
    no_image: false,
    no_selfie: false,
    no_docs: false,
    custom: '',
  })
  const [addForm, setAddForm] = useState<AddForm>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    school_id: '',
    start_date: '',
    pl_name: '',
    province: '',
    district: '',
    city: '',
    street: '',
    zip: '',
  })

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, customFrom, customTo, schoolFilter])

  // -------------------------------------------------------------------------
  // Data fetching
  // -------------------------------------------------------------------------

  function getPeriodDate(): string | null {
    if (period === '1d') return subDays(new Date(), 1).toISOString()
    if (period === '1w') return subWeeks(new Date(), 1).toISOString()
    if (period === '1m') return subMonths(new Date(), 1).toISOString()
    if (period === 'custom' && customFrom) return new Date(customFrom).toISOString()
    return null
  }

  async function fetchData() {
    setLoading(true)
    const since = getPeriodDate()

    const [facRes, schoolRes] = await Promise.all([
      supabase
        .from('facilitators')
        .select(
          'id, email, first_name, last_name, school_id, status, start_date, schools(name), profiles(first_name, last_name)',
        )
        .order('first_name'),
      supabase.from('schools').select('id, name').order('name'),
    ])

    // Session stats for the selected period
    let sessionQ = supabase
      .from('lesson_sessions')
      .select(
        'facilitator_id, start_auth_method, end_auth_method, start_location_status, end_location_status, login_at, logout_at, lesson_date',
      )
    if (since) sessionQ = sessionQ.gte('lesson_date', since.split('T')[0])
    if (period === 'custom' && customTo) sessionQ = sessionQ.lte('lesson_date', customTo)
    const { data: sessions } = await sessionQ

    // 30-day password count (always rolling 30 days, used for row highlighting)
    const thirtyAgo = subDays(new Date(), 30).toISOString().split('T')[0]
    const { data: pwd30 } = await supabase
      .from('lesson_sessions')
      .select('facilitator_id')
      .eq('start_auth_method', 'password')
      .gte('lesson_date', thirtyAgo)

    const pwd30Map: Record<string, number> = {}
    pwd30?.forEach((r) => {
      pwd30Map[r.facilitator_id] = (pwd30Map[r.facilitator_id] || 0) + 1
    })

    // Build per-facilitator stats
    type FacStats = {
      lessons: number
      passStart: number
      faceStart: number
      faceEnd: number
      passEnd: number
      systemEnd: number
      wrongLoc: number
      totalMin: number
      validSessions: number
      lastActivity: string | null
    }

    const statsMap: Record<string, FacStats> = {}

    sessions?.forEach((s) => {
      const fid = s.facilitator_id
      if (!statsMap[fid]) {
        statsMap[fid] = {
          lessons: 0,
          passStart: 0,
          faceStart: 0,
          faceEnd: 0,
          passEnd: 0,
          systemEnd: 0,
          wrongLoc: 0,
          totalMin: 0,
          validSessions: 0,
          lastActivity: null,
        }
      }
      const st = statsMap[fid]
      st.lessons++
      if (s.start_auth_method === 'password') st.passStart++
      if (s.start_auth_method === 'face_scan') st.faceStart++
      if (s.end_auth_method === 'face_scan') st.faceEnd++
      if (s.end_auth_method === 'password') st.passEnd++
      if (s.end_auth_method === 'system') st.systemEnd++
      if (s.start_location_status === 'mismatch' || s.end_location_status === 'mismatch') {
        st.wrongLoc++
      }
      if (s.login_at && s.logout_at) {
        const mins =
          (new Date(s.logout_at).getTime() - new Date(s.login_at).getTime()) / 60000
        if (mins > 0 && mins <= 55) {
          st.totalMin += mins
          st.validSessions++
        }
      }
      if (s.login_at && (!st.lastActivity || s.login_at > st.lastActivity)) {
        st.lastActivity = s.login_at
      }
    })

    const emptyStats: FacStats = {
      lessons: 0,
      passStart: 0,
      faceStart: 0,
      faceEnd: 0,
      passEnd: 0,
      systemEnd: 0,
      wrongLoc: 0,
      totalMin: 0,
      validSessions: 0,
      lastActivity: null,
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows: FacilitatorRow[] = (facRes.data || []).map((f: any) => {
      const st = statsMap[f.id] ?? emptyStats
      return {
        id: f.id,
        email: f.email,
        first_name: f.first_name,
        last_name: f.last_name,
        school_id: f.school_id,
        school_name: (f.schools as any)?.name ?? '',
        status: f.status,
        start_date: f.start_date,
        pl_name: f.profiles
          ? `${f.profiles.first_name ?? ''} ${f.profiles.last_name ?? ''}`.trim()
          : '',
        num_lessons: st.lessons,
        password_logins: st.passStart,
        avg_length: st.validSessions > 0 ? Math.round(st.totalMin / st.validSessions) : null,
        last_activity: st.lastActivity,
        password_logins_30d: pwd30Map[f.id] ?? 0,
      }
    })

    // Global metrics across all facilitators for the period
    const allS = sessions ?? []
    let totalMin = 0
    let validDurCount = 0
    allS.forEach((s) => {
      if (s.login_at && s.logout_at) {
        const m = (new Date(s.logout_at).getTime() - new Date(s.login_at).getTime()) / 60000
        if (m > 0 && m <= 55) {
          totalMin += m
          validDurCount++
        }
      }
    })

    setMetrics({
      total_lessons: allS.length,
      face_start: allS.filter((s) => s.start_auth_method === 'face_scan').length,
      pass_start: allS.filter((s) => s.start_auth_method === 'password').length,
      avg_duration: validDurCount > 0 ? Math.round(totalMin / validDurCount) : 0,
      timeout_end: allS.filter((s) => s.end_auth_method === 'system').length,
      face_end: allS.filter((s) => s.end_auth_method === 'face_scan').length,
      pass_end: allS.filter((s) => s.end_auth_method === 'password').length,
      wrong_location: allS.filter(
        (s) => s.start_location_status === 'mismatch' || s.end_location_status === 'mismatch',
      ).length,
    })

    setFacilitators(rows)
    setSchools(schoolRes.data ?? [])
    setLoading(false)
  }

  // -------------------------------------------------------------------------
  // Client-side filtering
  // -------------------------------------------------------------------------

  function applyActiveFilters(rows: FacilitatorRow[]) {
    return rows.filter((r) => {
      if (r.status !== 'active') return false
      if (schoolFilter !== 'all' && r.school_id !== schoolFilter) return false
      if (riskFilter === 'warning' && !(r.password_logins_30d >= 5 && r.password_logins_30d <= 10))
        return false
      if (riskFilter === 'systematic' && r.password_logins_30d <= 10) return false
      return true
    })
  }

  function applyInactiveFilters(rows: FacilitatorRow[]) {
    return rows.filter((r) => {
      if (r.status === 'active') return false
      if (inactiveStatus !== 'all' && r.status !== inactiveStatus) return false
      if (schoolFilter !== 'all' && r.school_id !== schoolFilter) return false
      return true
    })
  }

  function getRowClass(pwd30: number) {
    if (pwd30 > 10) return 'table-row-red'
    if (pwd30 >= 5) return 'table-row-yellow'
    return ''
  }

  // -------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------

  async function handleApprove(f: FacilitatorRow) {
    const { error } = await supabase
      .from('facilitators')
      .update({ status: 'active' })
      .eq('id', f.id)
    if (error) {
      toast.error('Failed to approve')
      return
    }
    toast.success('Facilitator approved')
    fetchData()
  }

  async function handleReject() {
    if (!rejectTarget) return
    const { error } = await supabase
      .from('facilitators')
      .update({ status: 'rejected' })
      .eq('id', rejectTarget.id)
    if (error) {
      toast.error('Failed to reject')
      return
    }
    toast.success('Facilitator rejected')
    setShowRejectModal(false)
    setRejectTarget(null)
    setRejectReasons({ no_image: false, no_selfie: false, no_docs: false, custom: '' })
    fetchData()
  }

  async function handleAddFacilitator(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('facilitators').insert({
      email: addForm.email,
      first_name: addForm.first_name,
      last_name: addForm.last_name,
      phone: addForm.phone,
      school_id: addForm.school_id || null,
      start_date: addForm.start_date || null,
      status: 'invited',
      city: addForm.city,
      street: addForm.street,
      zip: addForm.zip,
    })
    if (error) {
      toast.error('Failed to add facilitator')
      return
    }
    toast.success('Facilitator added successfully')
    setShowAddModal(false)
    setAddForm({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      school_id: '',
      start_date: '',
      pl_name: '',
      province: '',
      district: '',
      city: '',
      street: '',
      zip: '',
    })
    fetchData()
  }

  // -------------------------------------------------------------------------
  // Derived data
  // -------------------------------------------------------------------------

  const activeRows = applyActiveFilters(facilitators)
  const inactiveRows = applyInactiveFilters(facilitators)
  const invitedCount = facilitators.filter((f) => f.status === 'invited').length
  const pendingCount = facilitators.filter((f) => f.status === 'pending_approval').length

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Facilitators List</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage and monitor all facilitators</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} /> Add New Facilitator
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(['active', 'inactive'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-md transition-colors',
              tab === t
                ? 'bg-white shadow-sm text-gray-900'
                : 'text-gray-600 hover:text-gray-900',
            )}
          >
            {t === 'active' ? 'Active Facilitators' : 'Not Active Facilitators'}
          </button>
        ))}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* ACTIVE TAB                                                           */}
      {/* ------------------------------------------------------------------ */}
      {tab === 'active' && (
        <>
          {/* Filters */}
          <div className="flex gap-3 flex-wrap items-end">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Period</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as PeriodOption)}
                className="w-auto"
              >
                <option value="all">All Time</option>
                <option value="1d">1 Day</option>
                <option value="1w">1 Week</option>
                <option value="1m">1 Month</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            {period === 'custom' && (
              <>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">From</label>
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="w-auto"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">To</label>
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="w-auto"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs text-gray-500 mb-1">School</label>
              <select
                value={schoolFilter}
                onChange={(e) => setSchoolFilter(e.target.value)}
                className="w-auto"
              >
                <option value="all">All Schools</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Risk Level</label>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="w-auto"
              >
                <option value="all">All</option>
                <option value="warning">Warning (yellow)</option>
                <option value="systematic">Systematic (red)</option>
              </select>
            </div>
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricCard metricKey="total_lessons" label="Total Lessons" value={metrics.total_lessons} />
            <MetricCard metricKey="face_start" label="Face Scan Start" value={metrics.face_start} />
            <MetricCard metricKey="pass_start" label="Password Start" value={metrics.pass_start} />
            <MetricCard metricKey="avg_duration" label="Avg Duration (min)" value={metrics.avg_duration} />
            <MetricCard metricKey="timeout_end" label="System Timeout End" value={metrics.timeout_end} />
            <MetricCard metricKey="face_end" label="Face Scan End" value={metrics.face_end} />
            <MetricCard metricKey="pass_end" label="Password End" value={metrics.pass_end} />
            <MetricCard metricKey="wrong_location" label="Wrong Location" value={metrics.wrong_location} />
          </div>

          {/* Active facilitators table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-4 py-3 text-left font-medium text-gray-600">ID</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">
                      Facilitator Email
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">
                      <span className="flex items-center gap-1">
                        School <Filter size={12} />
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">
                      <span className="flex items-center gap-1">
                        No. Lessons <ArrowUpDown size={12} />
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">
                      <span className="flex items-center gap-1">
                        Pwd Logins (30d) <ArrowUpDown size={12} />
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">
                      <span className="flex items-center gap-1">
                        Avg Duration <ArrowUpDown size={12} />
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">
                      <span className="flex items-center gap-1">
                        Last Activity <ArrowUpDown size={12} />
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                        Loading...
                      </td>
                    </tr>
                  ) : activeRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                        No active facilitators found
                      </td>
                    </tr>
                  ) : (
                    activeRows.map((f, i) => (
                      <tr
                        key={f.id}
                        className={cn(
                          'border-b border-gray-100',
                          getRowClass(f.password_logins_30d),
                        )}
                      >
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">{i + 1}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => router.push(`/facilitators/${f.id}/log`)}
                            className="text-blue-700 hover:underline font-medium text-left"
                          >
                            {f.email}
                          </button>
                          <div className="text-xs text-gray-500">
                            {f.first_name} {f.last_name}
                          </div>
                        </td>
                        <td className="px-4 py-3">{f.school_name}</td>
                        <td className="px-4 py-3">{f.num_lessons}</td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              'font-medium',
                              f.password_logins_30d > 10
                                ? 'text-red-600'
                                : f.password_logins_30d >= 5
                                  ? 'text-yellow-600'
                                  : '',
                            )}
                          >
                            {f.password_logins_30d}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {f.avg_length != null ? `${f.avg_length} min` : '—'}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-600">
                          {f.last_activity
                            ? format(new Date(f.last_activity), 'dd MMM yyyy HH:mm')
                            : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2 flex-wrap">
                            <button className="btn-secondary text-xs px-2 py-1 flex items-center gap-1">
                              <Plus size={12} /> Add to Checklist
                            </button>
                            <button
                              onClick={() => router.push(`/facilitators/${f.id}/log`)}
                              className="btn-secondary text-xs px-2 py-1 flex items-center gap-1"
                            >
                              <Eye size={12} /> Action Log
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* INACTIVE TAB                                                         */}
      {/* ------------------------------------------------------------------ */}
      {tab === 'inactive' && (
        <>
          {/* Inactive metrics */}
          <div className="grid grid-cols-2 gap-3 w-fit">
            <div className="card p-4">
              <p className="text-xs text-gray-500">Invited</p>
              <p className="text-2xl font-bold">{invitedCount}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Pending Approval</p>
              <p className="text-2xl font-bold">{pendingCount}</p>
            </div>
          </div>

          {/* Inactive filters */}
          <div className="flex gap-3 flex-wrap">
            <select
              value={inactiveStatus}
              onChange={(e) => setInactiveStatus(e.target.value)}
              className="w-auto"
            >
              <option value="all">All Statuses</option>
              <option value="invited">Invited</option>
              <option value="pending_approval">Pending Approval</option>
            </select>
            <select
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="w-auto"
            >
              <option value="all">All Schools</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Inactive facilitators table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-4 py-3 text-left font-medium text-gray-600">ID</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Email</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">School</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Start Date</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">PL in Charge</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                        Loading...
                      </td>
                    </tr>
                  ) : inactiveRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                        No inactive facilitators
                      </td>
                    </tr>
                  ) : (
                    inactiveRows.map((f, i) => (
                      <tr
                        key={f.id}
                        className={cn(
                          'border-b border-gray-100',
                          f.status === 'rejected' ? 'bg-red-50' : '',
                        )}
                      >
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">{i + 1}</td>
                        <td className="px-4 py-3">
                          {f.email}
                          <div className="text-xs text-gray-500">
                            {f.first_name} {f.last_name}
                          </div>
                        </td>
                        <td className="px-4 py-3">{f.school_name}</td>
                        <td className="px-4 py-3 text-xs">
                          {f.start_date
                            ? format(new Date(f.start_date), 'dd MMM yyyy')
                            : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              'badge',
                              f.status === 'invited'
                                ? 'badge-blue'
                                : f.status === 'pending_approval'
                                  ? 'badge-yellow'
                                  : 'badge-red',
                            )}
                          >
                            {f.status === 'invited'
                              ? 'Invited'
                              : f.status === 'pending_approval'
                                ? 'Pending Approval'
                                : 'Rejected'}
                          </span>
                        </td>
                        <td className="px-4 py-3">{f.pl_name || '—'}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2 flex-wrap">
                            {f.status === 'pending_approval' && (
                              <button
                                onClick={() => handleApprove(f)}
                                className="btn-primary text-xs px-2 py-1"
                              >
                                Approve
                              </button>
                            )}
                            {f.status !== 'rejected' && (
                              <button
                                onClick={() => {
                                  setRejectTarget(f)
                                  setShowRejectModal(true)
                                }}
                                className="btn-danger text-xs px-2 py-1"
                              >
                                Reject
                              </button>
                            )}
                            <button className="btn-secondary text-xs px-2 py-1 flex items-center gap-1">
                              <Mail size={12} /> Resend
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* REJECT MODAL                                                         */}
      {/* ------------------------------------------------------------------ */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Reject Facilitator</h3>
              <button
                onClick={() => {
                  setShowRejectModal(false)
                  setRejectTarget(null)
                }}
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Select reasons for rejection:
            </p>
            <div className="space-y-3 mb-4">
              {(
                [
                  ['no_image', 'No uploaded image'],
                  ['no_selfie', 'No selfie'],
                  ['no_docs', 'No requested documents'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rejectReasons[key]}
                    onChange={(e) =>
                      setRejectReasons((prev) => ({ ...prev, [key]: e.target.checked }))
                    }
                    className="w-auto"
                  />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
              <textarea
                placeholder="Custom reason..."
                rows={3}
                value={rejectReasons.custom}
                onChange={(e) =>
                  setRejectReasons((prev) => ({ ...prev, custom: e.target.value }))
                }
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowRejectModal(false)
                  setRejectTarget(null)
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button onClick={handleReject} className="btn-danger">
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* ADD FACILITATOR MODAL                                                */}
      {/* ------------------------------------------------------------------ */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Add New Facilitator</h3>
              <button onClick={() => setShowAddModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddFacilitator} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">First Name *</label>
                <input
                  type="text"
                  required
                  value={addForm.first_name}
                  onChange={(e) => setAddForm((p) => ({ ...p, first_name: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Last Name *</label>
                <input
                  type="text"
                  required
                  value={addForm.last_name}
                  onChange={(e) => setAddForm((p) => ({ ...p, last_name: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={addForm.email}
                  onChange={(e) => setAddForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input
                  type="text"
                  value={addForm.phone}
                  onChange={(e) => setAddForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">School *</label>
                <select
                  required
                  value={addForm.school_id}
                  onChange={(e) => setAddForm((p) => ({ ...p, school_id: e.target.value }))}
                >
                  <option value="">Select School</option>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={addForm.start_date}
                  onChange={(e) => setAddForm((p) => ({ ...p, start_date: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">PL in Charge</label>
                <input
                  type="text"
                  value={addForm.pl_name}
                  onChange={(e) => setAddForm((p) => ({ ...p, pl_name: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Province</label>
                <input
                  type="text"
                  value={addForm.province}
                  onChange={(e) => setAddForm((p) => ({ ...p, province: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">District</label>
                <input
                  type="text"
                  value={addForm.district}
                  onChange={(e) => setAddForm((p) => ({ ...p, district: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">City</label>
                <input
                  type="text"
                  value={addForm.city}
                  onChange={(e) => setAddForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Street</label>
                <input
                  type="text"
                  value={addForm.street}
                  onChange={(e) => setAddForm((p) => ({ ...p, street: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Zip</label>
                <input
                  type="text"
                  value={addForm.zip}
                  onChange={(e) => setAddForm((p) => ({ ...p, zip: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Upload Images</label>
                <input type="file" accept="image/*" multiple className="w-auto" />
              </div>
              <div className="col-span-2 flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add Facilitator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
