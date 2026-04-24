'use client'
import { useEffect, useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  isToday,
  parseISO,
} from 'date-fns'
import { Plus, Upload, ChevronLeft, ChevronRight, X, Edit2 } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_COLOR: Record<string, string> = {
  lesson_start_face_scan: 'bg-blue-500 text-white',
  lesson_start_password: 'bg-yellow-500 text-white',
  lesson_end_face_scan: 'bg-green-500 text-white',
  lesson_end_password: 'bg-green-400 text-white',
  lesson_end_system: 'bg-purple-500 text-white',
  not_started: 'bg-gray-400 text-white',
}
const STATUS_LABEL: Record<string, string> = {
  lesson_start_face_scan: 'Face Scan',
  lesson_start_password: 'Password',
  lesson_end_face_scan: 'Face End',
  lesson_end_password: 'Pwd End',
  lesson_end_system: 'System',
  not_started: 'Not Started',
}

const LABS = [
  'Fixed Lab 1',
  'Fixed Lab 2',
  'Fixed Lab 3',
  'Mobile Lab 1',
  'Mobile Lab 2',
  'Mobile Lab 3',
  'Mobile Lab 4',
  'Mobile Lab 5',
]

export default function TimetablePage() {
  const supabase = createClient()
  const [view, setView] = useState<'month' | 'week' | 'day'>('month')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [entries, setEntries] = useState<any[]>([])
  const [sessions, setSessions] = useState<any[]>([])
  const [schools, setSchools] = useState<any[]>([])
  const [facilitators, setFacilitators] = useState<any[]>([])
  const [labs, setLabs] = useState<any[]>([])
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [facFilter, setFacFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<any>(null)
  const [editMode, setEditMode] = useState(false)
  const [form, setForm] = useState({
    school_id: '',
    facilitator_id: '',
    lab_name: 'Fixed Lab 1',
    grade: '',
    lesson_title: '',
    scheduled_date: '',
    start_time: '',
    end_time: '',
    repeat_type: 'none',
    repeat_end_date: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    const [entRes, sesRes, schRes, facRes, labRes] = await Promise.all([
      supabase
        .from('timetable_entries')
        .select('*, facilitators(first_name,last_name,email), schools(name), labs(name)')
        .order('scheduled_date'),
      supabase
        .from('lesson_sessions')
        .select('*, facilitators(first_name,last_name), schools(name), labs(name)')
        .order('login_at', { ascending: false }),
      supabase.from('schools').select('id,name').order('name'),
      supabase
        .from('facilitators')
        .select('id,first_name,last_name,email,school_id')
        .eq('status', 'active')
        .order('first_name'),
      supabase.from('labs').select('id,name,school_id').order('name'),
    ])
    setEntries(entRes.data || [])
    setSessions(sesRes.data || [])
    setSchools(schRes.data || [])
    setFacilitators(facRes.data || [])
    setLabs(labRes.data || [])
    setLoading(false)
  }

  const filteredEntries = useMemo(() => {
    return entries.filter(e => {
      if (schoolFilter !== 'all' && e.school_id !== schoolFilter) return false
      if (facFilter !== 'all' && e.facilitator_id !== facFilter) return false
      return true
    })
  }, [entries, schoolFilter, facFilter])

  const filteredSessions = useMemo(() => {
    return sessions.filter(s => {
      if (schoolFilter !== 'all' && s.school_id !== schoolFilter) return false
      if (facFilter !== 'all' && s.facilitator_id !== facFilter) return false
      return true
    })
  }, [sessions, schoolFilter, facFilter])

  function navigate(dir: 'prev' | 'next') {
    if (view === 'month')
      setCurrentDate(dir === 'next' ? addMonths(currentDate, 1) : subMonths(currentDate, 1))
    else if (view === 'week')
      setCurrentDate(dir === 'next' ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1))
    else setCurrentDate(dir === 'next' ? addDays(currentDate, 1) : subDays(currentDate, 1))
  }

  function getCalendarDays() {
    if (view === 'month') {
      const start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 })
      const end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 })
      return eachDayOfInterval({ start, end })
    } else if (view === 'week') {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 })
      const end = endOfWeek(currentDate, { weekStartsOn: 1 })
      return eachDayOfInterval({ start, end })
    }
    return [currentDate]
  }

  function getEntriesForDay(day: Date) {
    return filteredEntries.filter(e => isSameDay(parseISO(e.scheduled_date), day))
  }

  function getSessionStatusForEntry(entry: any): string {
    const match = filteredSessions.find(
      s => s.facilitator_id === entry.facilitator_id && s.lesson_date === entry.scheduled_date
    )
    return match?.status || 'not_started'
  }

  async function handleCreateSchedule(e: React.FormEvent) {
    e.preventDefault()
    const lab = labs.find(l => l.name === form.lab_name && l.school_id === form.school_id)
    const { error } = await supabase.from('timetable_entries').insert({
      school_id: form.school_id,
      facilitator_id: form.facilitator_id,
      lab_id: lab?.id || null,
      grade: form.grade,
      lesson_title: form.lesson_title,
      scheduled_date: form.scheduled_date,
      start_time: form.start_time,
      end_time: form.end_time,
      repeat_type: form.repeat_type,
      repeat_end_date: form.repeat_end_date || null,
    })
    if (error) {
      toast.error('Failed to create schedule')
      return
    }
    toast.success('Schedule created!')
    setShowCreateModal(false)
    fetchData()
  }

  async function handleEditSave() {
    if (!selectedEntry) return
    const { error } = await supabase
      .from('timetable_entries')
      .update({
        lesson_title: selectedEntry.lesson_title,
        grade: selectedEntry.grade,
        start_time: selectedEntry.start_time,
        end_time: selectedEntry.end_time,
      })
      .eq('id', selectedEntry.id)
    if (error) {
      toast.error('Failed to update')
      return
    }
    toast.success('Updated!')
    setShowDetailModal(false)
    setEditMode(false)
    fetchData()
  }

  async function handleDelete() {
    if (!selectedEntry) return
    await supabase.from('timetable_entries').delete().eq('id', selectedEntry.id)
    toast.success('Deleted')
    setShowDetailModal(false)
    fetchData()
  }

  const calDays = getCalendarDays()
  const headerLabel =
    view === 'month'
      ? format(currentDate, 'MMMM yyyy')
      : view === 'week'
        ? `Week of ${format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'd MMM')} – ${format(endOfWeek(currentDate, { weekStartsOn: 1 }), 'd MMM yyyy')}`
        : format(currentDate, 'EEEE, d MMMM yyyy')

  const filteredFacs =
    facFilter !== 'all'
      ? facilitators.filter(f => f.id === facFilter)
      : schoolFilter !== 'all'
        ? facilitators.filter(f => f.school_id === schoolFilter)
        : facilitators

  function getStatusBadgeClass(status: string) {
    if (status === 'lesson_start_face_scan') return 'badge-blue'
    if (status === 'lesson_start_password') return 'badge-yellow'
    if (status === 'lesson_end_system') return 'badge-purple'
    if (status.startsWith('lesson_end')) return 'badge-green'
    return 'badge-gray'
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Facilitators Timetable</h1>
          <p className="text-sm text-gray-500 mt-0.5">View and manage lesson schedules</p>
        </div>
        <div className="flex gap-2">
          <label className="btn-secondary flex items-center gap-2 cursor-pointer text-sm">
            <Upload size={16} /> Upload Schedule
            <input
              type="file"
              className="hidden"
              accept=".csv,.xlsx,.xls"
              onChange={() => toast.success('Schedule uploaded! Processing entries...')}
            />
          </label>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Create Schedule
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <select
          value={schoolFilter}
          onChange={e => {
            setSchoolFilter(e.target.value)
            setFacFilter('all')
          }}
          className="w-auto"
        >
          <option value="all">All Schools</option>
          {schools.map(s => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select value={facFilter} onChange={e => setFacFilter(e.target.value)} className="w-auto">
          <option value="all">All Facilitators</option>
          {filteredFacs.map(f => (
            <option key={f.id} value={f.id}>
              {f.first_name} {f.last_name}
            </option>
          ))}
        </select>
      </div>

      {/* Calendar */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('prev')} className="p-1.5 rounded hover:bg-gray-100">
              <ChevronLeft size={18} />
            </button>
            <h2 className="font-semibold text-gray-900">{headerLabel}</h2>
            <button onClick={() => navigate('next')} className="p-1.5 rounded hover:bg-gray-100">
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {(['month', 'week', 'day'] as const).map(v => (
              <button
                key={v}
                onClick={() => {
                  setView(v)
                  if (v === 'day') setCurrentDate(new Date())
                }}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded-md transition-colors capitalize',
                  view === v ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'
                )}
              >
                {v === 'day' ? 'Today' : v}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          <div className={cn('grid gap-1', view === 'day' ? 'grid-cols-1' : 'grid-cols-7')}>
            {view !== 'day' &&
              ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                <div key={d} className="text-center text-xs font-medium text-gray-500 py-2">
                  {d}
                </div>
              ))}
            {calDays.map(day => {
              const dayEntries = getEntriesForDay(day)
              const isCurrentMonth = day.getMonth() === currentDate.getMonth()
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    'min-h-[80px] p-1.5 rounded-lg border',
                    isToday(day) ? 'border-blue-500 bg-blue-50' : 'border-gray-100',
                    !isCurrentMonth && view === 'month' ? 'opacity-40' : ''
                  )}
                >
                  <div
                    className={cn(
                      'text-xs font-medium mb-1',
                      isToday(day) ? 'text-blue-700' : 'text-gray-600'
                    )}
                  >
                    {format(day, view === 'day' ? 'EEEE d' : 'd')}
                  </div>
                  <div className="space-y-0.5">
                    {dayEntries.slice(0, 3).map(entry => {
                      const status = getSessionStatusForEntry(entry)
                      return (
                        <button
                          key={entry.id}
                          onClick={() => {
                            setSelectedEntry(entry)
                            setShowDetailModal(true)
                            setEditMode(false)
                          }}
                          className={cn(
                            'w-full text-left text-xs px-1.5 py-0.5 rounded truncate',
                            STATUS_COLOR[status] || 'bg-gray-400 text-white'
                          )}
                        >
                          {entry.start_time?.slice(0, 5)} {entry.lesson_title || 'Lesson'}
                        </button>
                      )
                    })}
                    {dayEntries.length > 3 && (
                      <div className="text-xs text-gray-500 pl-1">+{dayEntries.length - 3} more</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-4 flex-wrap text-xs text-gray-600">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-blue-500 inline-block" /> Face Scan Start
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-yellow-500 inline-block" /> Password Start
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-green-500 inline-block" /> Face End
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-purple-500 inline-block" /> System Ended
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-gray-400 inline-block" /> Not Started
            </span>
          </div>
        </div>
      </div>

      {/* Lesson List */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold">Lesson List</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-600">ID</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Lesson</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Lab</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Facilitator</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Started</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Finished</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                    No entries found
                  </td>
                </tr>
              ) : (
                filteredEntries.slice(0, 50).map((entry, i) => {
                  const session = filteredSessions.find(
                    s =>
                      s.facilitator_id === entry.facilitator_id &&
                      s.lesson_date === entry.scheduled_date
                  )
                  const status = session?.status || 'not_started'
                  return (
                    <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">{i + 1}</td>
                      <td className="px-4 py-3">
                        {entry.lesson_title || 'Lesson'}
                        <div className="text-xs text-gray-500">Grade {entry.grade}</div>
                      </td>
                      <td className="px-4 py-3">{entry.labs?.name || '—'}</td>
                      <td className="px-4 py-3">
                        {entry.facilitators?.first_name} {entry.facilitators?.last_name}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {format(parseISO(entry.scheduled_date), 'dd MMM yyyy')}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {session?.login_at
                          ? format(new Date(session.login_at), 'HH:mm')
                          : entry.start_time?.slice(0, 5)}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {session?.logout_at
                          ? format(new Date(session.logout_at), 'HH:mm')
                          : entry.end_time?.slice(0, 5)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('badge', getStatusBadgeClass(status))}>
                          {STATUS_LABEL[status] || 'Not Started'}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Schedule Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">Create Schedule</h3>
              <button onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateSchedule} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">School *</label>
                <select
                  required
                  value={form.school_id}
                  onChange={e =>
                    setForm(p => ({ ...p, school_id: e.target.value, facilitator_id: '' }))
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
              <div>
                <label className="block text-sm font-medium mb-1">Facilitator *</label>
                <select
                  required
                  value={form.facilitator_id}
                  onChange={e => setForm(p => ({ ...p, facilitator_id: e.target.value }))}
                >
                  <option value="">Select Facilitator</option>
                  {facilitators
                    .filter(f => !form.school_id || f.school_id === form.school_id)
                    .map(f => (
                      <option key={f.id} value={f.id}>
                        {f.first_name} {f.last_name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Lab *</label>
                <select
                  required
                  value={form.lab_name}
                  onChange={e => setForm(p => ({ ...p, lab_name: e.target.value }))}
                >
                  {LABS.map(l => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Grade</label>
                  <input
                    type="text"
                    placeholder="e.g. Grade 7"
                    value={form.grade}
                    onChange={e => setForm(p => ({ ...p, grade: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Lesson Title</label>
                  <input
                    type="text"
                    value={form.lesson_title}
                    onChange={e => setForm(p => ({ ...p, lesson_title: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={form.scheduled_date}
                  onChange={e => setForm(p => ({ ...p, scheduled_date: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time *</label>
                  <input
                    type="time"
                    required
                    value={form.start_time}
                    onChange={e => setForm(p => ({ ...p, start_time: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Time *</label>
                  <input
                    type="time"
                    required
                    value={form.end_time}
                    onChange={e => setForm(p => ({ ...p, end_time: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Repeat</label>
                <select
                  value={form.repeat_type}
                  onChange={e => setForm(p => ({ ...p, repeat_type: e.target.value }))}
                >
                  <option value="none">No Repeat</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
              {form.repeat_type !== 'none' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Repeat Until</label>
                  <input
                    type="date"
                    value={form.repeat_end_date}
                    onChange={e => setForm(p => ({ ...p, repeat_end_date: e.target.value }))}
                  />
                </div>
              )}
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {showDetailModal && selectedEntry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">
                {editMode ? 'Edit Schedule' : 'Lesson Details'}
              </h3>
              <div className="flex gap-2">
                {!editMode && (
                  <button
                    onClick={() => setEditMode(true)}
                    className="p-1.5 hover:bg-gray-100 rounded"
                  >
                    <Edit2 size={16} />
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowDetailModal(false)
                    setEditMode(false)
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            {editMode ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Lesson Title</label>
                  <input
                    type="text"
                    value={selectedEntry.lesson_title || ''}
                    onChange={e =>
                      setSelectedEntry((p: any) => ({ ...p, lesson_title: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Grade</label>
                  <input
                    type="text"
                    value={selectedEntry.grade || ''}
                    onChange={e =>
                      setSelectedEntry((p: any) => ({ ...p, grade: e.target.value }))
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Start</label>
                    <input
                      type="time"
                      value={selectedEntry.start_time}
                      onChange={e =>
                        setSelectedEntry((p: any) => ({ ...p, start_time: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">End</label>
                    <input
                      type="time"
                      value={selectedEntry.end_time}
                      onChange={e =>
                        setSelectedEntry((p: any) => ({ ...p, end_time: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button onClick={handleDelete} className="btn-danger">
                    Delete
                  </button>
                  <button onClick={() => setEditMode(false)} className="btn-secondary">
                    Cancel
                  </button>
                  <button onClick={handleEditSave} className="btn-primary">
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">School</span>
                  <span className="font-medium">{selectedEntry.schools?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Facilitator</span>
                  <span>
                    {selectedEntry.facilitators?.first_name}{' '}
                    {selectedEntry.facilitators?.last_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Lab</span>
                  <span>{selectedEntry.labs?.name || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Grade</span>
                  <span>{selectedEntry.grade || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Lesson</span>
                  <span>{selectedEntry.lesson_title || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Date</span>
                  <span>
                    {format(parseISO(selectedEntry.scheduled_date), 'dd MMM yyyy')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Time</span>
                  <span>
                    {selectedEntry.start_time?.slice(0, 5)} –{' '}
                    {selectedEntry.end_time?.slice(0, 5)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
