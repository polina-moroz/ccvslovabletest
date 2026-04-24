'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ArrowLeft, MapPin, Image as ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  lesson_start_face_scan: { label: 'Face Scan Start', cls: 'badge-blue' },
  lesson_start_password: { label: 'Password Start', cls: 'badge-yellow' },
  lesson_end_face_scan: { label: 'Face Scan End', cls: 'badge-green' },
  lesson_end_password: { label: 'Password End', cls: 'badge-green' },
  lesson_end_system: { label: 'System Ended', cls: 'badge-purple' },
  not_started: { label: 'Not Started', cls: 'badge-gray' },
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type FacilitatorDetail = {
  id: string
  email: string
  first_name: string
  last_name: string
  schools: { name: string } | null
}

type SessionRow = {
  id: string
  facilitator_id: string
  school_id: string | null
  lab_id: string | null
  status: string
  start_auth_method: string | null
  end_auth_method: string | null
  start_location_status: string | null
  end_location_status: string | null
  start_location_mismatch_meters: number | null
  start_location_photo_url: string | null
  login_at: string | null
  logout_at: string | null
  lesson_date: string | null
  schools: { name: string } | null
  labs: { name: string } | null
}

type MetricSummary = {
  total: number
  faceStart: number
  passStart: number
  faceEnd: number
  passEnd: number
  systemEnd: number
  wrongLoc: number
  avgDur: number
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function FacilitatorLogPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()

  const [facilitator, setFacilitator] = useState<FacilitatorDetail | null>(null)
  const [sessions, setSessions] = useState<SessionRow[]>([])
  const [metrics, setMetrics] = useState<MetricSummary>({
    total: 0,
    faceStart: 0,
    passStart: 0,
    faceEnd: 0,
    passEnd: 0,
    systemEnd: 0,
    wrongLoc: 0,
    avgDur: 0,
  })
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [facRes, sessRes] = await Promise.all([
        supabase
          .from('facilitators')
          .select('id, email, first_name, last_name, schools(name)')
          .eq('id', id)
          .single(),
        supabase
          .from('lesson_sessions')
          .select(
            'id, facilitator_id, school_id, lab_id, status, start_auth_method, end_auth_method, start_location_status, end_location_status, start_location_mismatch_meters, start_location_photo_url, login_at, logout_at, lesson_date, schools(name), labs(name)',
          )
          .eq('facilitator_id', id)
          .order('login_at', { ascending: false }),
      ])

      setFacilitator(facRes.data as FacilitatorDetail | null)

      const s: SessionRow[] = (sessRes.data ?? []) as unknown as SessionRow[]
      setSessions(s)

      // Compute metrics
      let totalMin = 0
      let validCount = 0
      s.forEach((x) => {
        if (x.login_at && x.logout_at) {
          const m =
            (new Date(x.logout_at).getTime() - new Date(x.login_at).getTime()) / 60000
          if (m > 0 && m <= 55) {
            totalMin += m
            validCount++
          }
        }
      })

      setMetrics({
        total: s.length,
        faceStart: s.filter((x) => x.start_auth_method === 'face_scan').length,
        passStart: s.filter((x) => x.start_auth_method === 'password').length,
        faceEnd: s.filter((x) => x.end_auth_method === 'face_scan').length,
        passEnd: s.filter((x) => x.end_auth_method === 'password').length,
        systemEnd: s.filter((x) => x.end_auth_method === 'system').length,
        wrongLoc: s.filter(
          (x) =>
            x.start_location_status === 'mismatch' || x.end_location_status === 'mismatch',
        ).length,
        avgDur: validCount > 0 ? Math.round(totalMin / validCount) : 0,
      })

      setLoading(false)
    }
    load()
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  function lessonLength(s: SessionRow): number | null {
    if (!s.login_at || !s.logout_at) return null
    return Math.round(
      (new Date(s.logout_at).getTime() - new Date(s.login_at).getTime()) / 60000,
    )
  }

  if (loading) {
    return <div className="p-6 text-gray-500">Loading...</div>
  }

  return (
    <div className="p-6 space-y-6">
      {/* Back link */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-700 hover:underline text-sm"
      >
        <ArrowLeft size={16} /> Back to Facilitators
      </button>

      {/* Facilitator header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-blue-700 font-bold text-lg">
            {facilitator?.first_name?.[0]}
            {facilitator?.last_name?.[0]}
          </span>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {facilitator?.first_name} {facilitator?.last_name}
          </h1>
          <p className="text-gray-500 text-sm">
            {facilitator?.email}
            {facilitator?.schools?.name ? ` · ${facilitator.schools.name}` : ''}
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(
          [
            ['Total Lessons', metrics.total],
            ['Face Start', metrics.faceStart],
            ['Password Start', metrics.passStart],
            ['Avg Duration', `${metrics.avgDur} min`],
            ['System End', metrics.systemEnd],
            ['Face End', metrics.faceEnd],
            ['Password End', metrics.passEnd],
            ['Wrong Location', metrics.wrongLoc],
          ] as [string, string | number][]
        ).map(([label, val]) => (
          <div key={label} className="card p-4">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-2xl font-bold mt-1">{val}</p>
          </div>
        ))}
      </div>

      {/* Activity log table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Activity Log</h2>
          <p className="text-xs text-gray-500 mt-0.5">{sessions.length} sessions total</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-600">ID</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">School</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Lab</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Location</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Date / Time</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Duration</th>
              </tr>
            </thead>
            <tbody>
              {sessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    No sessions recorded
                  </td>
                </tr>
              ) : (
                sessions.map((s, i) => {
                  const startLocMismatch = s.start_location_status === 'mismatch'
                  const dur = lessonLength(s)
                  const statusInfo = STATUS_LABELS[s.status]

                  return (
                    <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">{i + 1}</td>
                      <td className="px-4 py-3">{s.schools?.name ?? '—'}</td>
                      <td className="px-4 py-3">{s.labs?.name ?? '—'}</td>
                      <td className="px-4 py-3">
                        {statusInfo ? (
                          <span className={cn('badge', statusInfo.cls)}>{statusInfo.label}</span>
                        ) : (
                          <span className="badge badge-gray">{s.status}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {startLocMismatch ? (
                          <button
                            onClick={() => {
                              if (s.start_location_photo_url) {
                                setSelectedPhoto(s.start_location_photo_url)
                              }
                            }}
                            className="flex items-center gap-1 text-red-600 hover:underline text-xs"
                          >
                            <MapPin size={12} />
                            Mismatch
                            {s.start_location_mismatch_meters != null
                              ? ` (${s.start_location_mismatch_meters}m)`
                              : ''}
                            {s.start_location_photo_url && <ImageIcon size={12} />}
                          </button>
                        ) : (
                          <span className="badge badge-green">OK</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {s.login_at
                          ? format(new Date(s.login_at), 'dd MMM yyyy HH:mm')
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        {dur != null ? (
                          <span
                            className={cn(
                              'font-medium',
                              dur > 55 || dur < 25 ? 'text-red-600' : 'text-gray-900',
                            )}
                          >
                            {dur} min
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Photo lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 cursor-pointer"
          onClick={() => setSelectedPhoto(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={selectedPhoto}
            alt="Location proof"
            className="max-w-full max-h-full rounded-lg"
          />
        </div>
      )}
    </div>
  )
}
