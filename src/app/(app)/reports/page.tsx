'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { format, parseISO } from 'date-fns'
import { Eye, X } from 'lucide-react'

export default function ReportsPage() {
  const supabase = createClient()
  const [visits, setVisits] = useState<any[]>([])
  const [schools, setSchools] = useState<any[]>([])
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [fromFilter, setFromFilter] = useState('')
  const [toFilter, setToFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedVisit, setSelectedVisit] = useState<any>(null)
  const [visitDetail, setVisitDetail] = useState<any>(null)

  useEffect(() => {
    fetchData()
  }, [schoolFilter, fromFilter, toFilter])

  async function fetchData() {
    const [visRes, schRes] = await Promise.all([
      supabase
        .from('school_visits')
        .select(
          '*, schools(name), profiles(first_name,last_name), visit_facilitators(count)'
        )
        .eq('status', 'completed')
        .order('visit_date', { ascending: false }),
      supabase.from('schools').select('id,name').order('name'),
    ])
    let v = visRes.data || []
    if (schoolFilter !== 'all') v = v.filter((x: any) => x.school_id === schoolFilter)
    if (fromFilter) v = v.filter((x: any) => x.visit_date >= fromFilter)
    if (toFilter) v = v.filter((x: any) => x.visit_date <= toFilter)
    setVisits(v)
    setSchools(schRes.data || [])
    setLoading(false)
  }

  async function viewReport(visit: any) {
    setSelectedVisit(visit)
    const [vfRes, meetRes, incRes] = await Promise.all([
      supabase
        .from('visit_facilitators')
        .select('*, facilitators(first_name,last_name,email)')
        .eq('visit_id', visit.id),
      supabase.from('visit_meetings').select('*').eq('visit_id', visit.id),
      supabase.from('visit_incidents').select('*').eq('visit_id', visit.id),
    ])
    setVisitDetail({
      facilitators: vfRes.data || [],
      meetings: meetRes.data || [],
      incidents: incRes.data || [],
    })
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-sm text-gray-500 mt-0.5">View completed visit reports</p>
      </div>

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

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Time</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">School</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">PL</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : visits.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                    No completed reports found
                  </td>
                </tr>
              ) : (
                visits.map(v => (
                  <tr key={v.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      {v.visit_date ? format(parseISO(v.visit_date), 'dd MMM yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3">{v.visit_time?.slice(0, 5) || '—'}</td>
                    <td className="px-4 py-3 font-medium">{v.schools?.name}</td>
                    <td className="px-4 py-3">
                      {v.profiles?.first_name} {v.profiles?.last_name}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => viewReport(v)}
                        className="btn-secondary text-xs px-2 py-1 flex items-center gap-1"
                      >
                        <Eye size={12} /> View Report
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedVisit && visitDetail && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">
                Visit Report — {selectedVisit.schools?.name}
              </h3>
              <button
                onClick={() => {
                  setSelectedVisit(null)
                  setVisitDetail(null)
                }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-5 text-sm">
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">Date</span>
                  <span>
                    {selectedVisit.visit_date
                      ? format(parseISO(selectedVisit.visit_date), 'dd MMM yyyy')
                      : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <span className="badge badge-green">Completed</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Location</span>
                  <span
                    className={
                      selectedVisit.location_status === 'mismatch'
                        ? 'text-red-600'
                        : 'text-green-600'
                    }
                  >
                    {selectedVisit.location_status || 'OK'}
                  </span>
                </div>
              </div>
              {selectedVisit.general_observation && (
                <div>
                  <h4 className="font-semibold mb-2">General Observation</h4>
                  <p className="text-gray-600">{selectedVisit.general_observation}</p>
                </div>
              )}
              {visitDetail.meetings?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Meetings</h4>
                  {visitDetail.meetings.map((m: any, i: number) => (
                    <div key={i} className="p-3 border border-gray-200 rounded-lg mb-2">
                      <div className="font-medium">{m.person_name || m.person_type}</div>
                      <div className="text-gray-600 text-xs mt-1">{m.summary}</div>
                    </div>
                  ))}
                </div>
              )}
              {visitDetail.incidents?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Incidents</h4>
                  {visitDetail.incidents.map((inc: any, i: number) => (
                    <div
                      key={i}
                      className="p-3 border border-red-100 bg-red-50 rounded-lg mb-2 text-red-800"
                    >
                      {inc.description}
                    </div>
                  ))}
                </div>
              )}
              {visitDetail.facilitators?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">
                    Facilitators Checked ({visitDetail.facilitators.length})
                  </h4>
                  {visitDetail.facilitators.map((vf: any) => (
                    <div
                      key={vf.id}
                      className="p-3 border border-gray-200 rounded-lg mb-2 flex items-center justify-between"
                    >
                      <span>
                        {vf.facilitators?.first_name} {vf.facilitators?.last_name}
                      </span>
                      <span
                        className={`badge ${vf.status === 'checked' ? 'badge-green' : 'badge-gray'}`}
                      >
                        {vf.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
