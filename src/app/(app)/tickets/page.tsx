'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { format, parseISO } from 'date-fns'
import { Plus, X, CheckCircle, XCircle, Calendar, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

const LEAVE_LABELS: Record<string, string> = {
  sick_leave: 'Sick Leave',
  vacation: 'Vacation',
  pto: 'PTO Request',
  family_responsibility: 'Family Responsibility',
}

export default function TicketsPage() {
  const supabase = createClient()
  const router = useRouter()
  const [requests, setRequests] = useState<any[]>([])
  const [schools, setSchools] = useState<any[]>([])
  const [facilitators, setFacilitators] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [facFilter, setFacFilter] = useState('all')
  const [fromFilter, setFromFilter] = useState('')
  const [toFilter, setToFilter] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [showReject, setShowReject] = useState(false)
  const [rejectTarget, setRejectTarget] = useState<any>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [showConfirmApprove, setShowConfirmApprove] = useState(false)
  const [approveTarget, setApproveTarget] = useState<any>(null)
  const [form, setForm] = useState({
    leave_type: 'sick_leave',
    date_from: '',
    date_to: '',
    comment: '',
    facilitator_id: '',
  })

  useEffect(() => {
    fetchData()
  }, [schoolFilter, facFilter, fromFilter, toFilter])

  async function fetchData() {
    const [reqRes, schRes, facRes] = await Promise.all([
      supabase
        .from('absence_requests')
        .select('*, facilitators(first_name,last_name,email,school_id), schools(name)')
        .order('created_at', { ascending: false }),
      supabase.from('schools').select('id,name').order('name'),
      supabase
        .from('facilitators')
        .select('id,first_name,last_name,school_id')
        .eq('status', 'active')
        .order('first_name'),
    ])
    let reqs = reqRes.data || []
    if (schoolFilter !== 'all') reqs = reqs.filter((r: any) => r.facilitators?.school_id === schoolFilter)
    if (facFilter !== 'all') reqs = reqs.filter((r: any) => r.facilitator_id === facFilter)
    if (fromFilter) reqs = reqs.filter((r: any) => r.date_from >= fromFilter)
    if (toFilter) reqs = reqs.filter((r: any) => r.date_to <= toFilter)
    setRequests(reqs)
    setSchools(schRes.data || [])
    setFacilitators(facRes.data || [])
    setLoading(false)
  }

  async function handleApprove() {
    if (!approveTarget) return
    await supabase.from('absence_requests').update({ status: 'approved' }).eq('id', approveTarget.id)
    toast.success('Request approved')
    setShowConfirmApprove(false)
    fetchData()
  }

  async function handleReject() {
    if (!rejectTarget || !rejectReason.trim()) {
      toast.error('Please provide a reason')
      return
    }
    await supabase
      .from('absence_requests')
      .update({ status: 'rejected', rejection_reason: rejectReason })
      .eq('id', rejectTarget.id)
    toast.success('Request rejected')
    setShowReject(false)
    setRejectReason('')
    fetchData()
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.comment.trim()) {
      toast.error('Comment is required')
      return
    }
    const { error } = await supabase.from('absence_requests').insert({
      facilitator_id: form.facilitator_id || null,
      leave_type: form.leave_type,
      date_from: form.date_from,
      date_to: form.date_to,
      comment: form.comment,
      status: 'pending',
    })
    if (error) {
      toast.error('Failed to create ticket')
      return
    }
    toast.success('Ticket created successfully')
    setShowCreate(false)
    fetchData()
  }

  const total = requests.length
  const approved = requests.filter(r => r.status === 'approved').length
  const rejected = requests.filter(r => r.status === 'rejected').length
  const pending = requests.filter(r => r.status === 'pending').length

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Tickets & Absence</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage facilitator leave requests and absences</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Create New Ticket
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">School</label>
          <select
            value={schoolFilter}
            onChange={e => setSchoolFilter(e.target.value)}
            className="w-auto"
          >
            <option value="all">All Schools</option>
            {schools.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Facilitator</label>
          <select
            value={facFilter}
            onChange={e => setFacFilter(e.target.value)}
            className="w-auto"
          >
            <option value="all">All Facilitators</option>
            {facilitators.map(f => (
              <option key={f.id} value={f.id}>
                {f.first_name} {f.last_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">From</label>
          <input
            type="date"
            value={fromFilter}
            onChange={e => setFromFilter(e.target.value)}
            className="w-auto"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">To</label>
          <input
            type="date"
            value={toFilter}
            onChange={e => setToFilter(e.target.value)}
            className="w-auto"
          />
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Requests', val: total, icon: Clock, cls: 'text-gray-600' },
          { label: 'Approved', val: approved, icon: CheckCircle, cls: 'text-green-600' },
          { label: 'Rejected', val: rejected, icon: XCircle, cls: 'text-red-600' },
          { label: 'Pending', val: pending, icon: Calendar, cls: 'text-blue-600' },
        ].map(m => (
          <div key={m.label} className="card p-4 flex items-center gap-4">
            <m.icon size={24} className={m.cls} />
            <div>
              <p className="text-xs text-gray-500">{m.label}</p>
              <p className="text-2xl font-bold">{m.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-600">ID</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Facilitator</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">School</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Leave Type</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">From</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">To</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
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
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                    No requests found
                  </td>
                </tr>
              ) : (
                requests.map((r, i) => (
                  <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500 font-mono text-xs">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">
                        {r.facilitators?.first_name} {r.facilitators?.last_name}
                      </div>
                      <div className="text-xs text-gray-500">{r.facilitators?.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      {r.schools?.name || r.facilitators?.school_id || '—'}
                    </td>
                    <td className="px-4 py-3">{LEAVE_LABELS[r.leave_type] || r.leave_type}</td>
                    <td className="px-4 py-3 text-xs">
                      {r.date_from ? format(parseISO(r.date_from), 'dd MMM yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {r.date_to ? format(parseISO(r.date_to), 'dd MMM yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'badge',
                          r.status === 'approved'
                            ? 'badge-green'
                            : r.status === 'rejected'
                              ? 'badge-red'
                              : 'badge-yellow'
                        )}
                      >
                        {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 flex-wrap">
                        <button
                          onClick={() => router.push('/timetable')}
                          className="btn-secondary text-xs px-2 py-1 flex items-center gap-1"
                        >
                          <Calendar size={11} /> Calendar
                        </button>
                        {r.status === 'pending' && (
                          <>
                            <button
                              onClick={() => {
                                setApproveTarget(r)
                                setShowConfirmApprove(true)
                              }}
                              className="btn-primary text-xs px-2 py-1"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                setRejectTarget(r)
                                setShowReject(true)
                              }}
                              className="btn-danger text-xs px-2 py-1"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approve confirmation */}
      {showConfirmApprove && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold mb-3">Confirm Approval</h3>
            <p className="text-sm text-gray-600 mb-5">
              Are you sure you want to approve this request?
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowConfirmApprove(false)} className="btn-secondary">
                No
              </button>
              <button onClick={handleApprove} className="btn-primary">
                Yes, Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {showReject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Reject Request</h3>
              <button onClick={() => setShowReject(false)}>
                <X size={20} />
              </button>
            </div>
            <textarea
              placeholder="Reason for rejection (required)..."
              rows={4}
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              className="mb-4"
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowReject(false)} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleReject} className="btn-danger">
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Ticket modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">Create New Ticket</h3>
              <button onClick={() => setShowCreate(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Facilitator</label>
                <select
                  value={form.facilitator_id}
                  onChange={e => setForm(p => ({ ...p, facilitator_id: e.target.value }))}
                >
                  <option value="">Select Facilitator</option>
                  {facilitators.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.first_name} {f.last_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Leave Type *</label>
                <select
                  required
                  value={form.leave_type}
                  onChange={e => setForm(p => ({ ...p, leave_type: e.target.value }))}
                >
                  <option value="sick_leave">Sick Leave</option>
                  <option value="vacation">Vacation</option>
                  <option value="pto">PTO Request</option>
                  <option value="family_responsibility">Family Responsibility</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Date From *</label>
                  <input
                    type="date"
                    required
                    value={form.date_from}
                    onChange={e => setForm(p => ({ ...p, date_from: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date To *</label>
                  <input
                    type="date"
                    required
                    value={form.date_to}
                    onChange={e => setForm(p => ({ ...p, date_to: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Comment *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Reason for request..."
                  value={form.comment}
                  onChange={e => setForm(p => ({ ...p, comment: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Upload Document (max 10MB)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="text-sm"
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
