import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST() {
  try {
    // Seed provinces
    const { data: provinces } = await supabase.from('provinces').upsert([
      { id: 'a1000000-0000-0000-0000-000000000001', name: 'Gauteng' },
      { id: 'a1000000-0000-0000-0000-000000000002', name: 'Western Cape' },
      { id: 'a1000000-0000-0000-0000-000000000003', name: 'KwaZulu-Natal' },
    ], { onConflict: 'id' }).select()

    // Seed districts
    await supabase.from('districts').upsert([
      { id: 'b1000000-0000-0000-0000-000000000001', name: 'Johannesburg South', province_id: 'a1000000-0000-0000-0000-000000000001' },
      { id: 'b1000000-0000-0000-0000-000000000002', name: 'Cape Town Metro', province_id: 'a1000000-0000-0000-0000-000000000002' },
      { id: 'b1000000-0000-0000-0000-000000000003', name: 'eThekwini', province_id: 'a1000000-0000-0000-0000-000000000003' },
    ], { onConflict: 'id' })

    // Seed schools
    await supabase.from('schools').upsert([
      { id: 'c1000000-0000-0000-0000-000000000001', name: 'Soweto Primary School', district_id: 'b1000000-0000-0000-0000-000000000001', province_id: 'a1000000-0000-0000-0000-000000000001', address: '12 Vilakazi St', city: 'Soweto', latitude: -26.2541, longitude: 27.8540 },
      { id: 'c1000000-0000-0000-0000-000000000002', name: 'Langa High School', district_id: 'b1000000-0000-0000-0000-000000000002', province_id: 'a1000000-0000-0000-0000-000000000002', address: '45 Washington Ave', city: 'Langa', latitude: -33.9320, longitude: 18.5610 },
      { id: 'c1000000-0000-0000-0000-000000000003', name: 'Umlazi Secondary School', district_id: 'b1000000-0000-0000-0000-000000000003', province_id: 'a1000000-0000-0000-0000-000000000003', address: '7 Bester Rd', city: 'Umlazi', latitude: -29.9750, longitude: 30.8910 },
    ], { onConflict: 'id' })

    // Seed labs (Fixed Lab 1-3, Mobile Lab 1-5 per school)
    const labsData = []
    const schoolIds = ['c1000000-0000-0000-0000-000000000001','c1000000-0000-0000-0000-000000000002','c1000000-0000-0000-0000-000000000003']
    let labIdx = 1
    for (const sid of schoolIds) {
      for (let i = 1; i <= 3; i++) {
        labsData.push({ id: `d${String(labIdx).padStart(7,'0')}-0000-0000-0000-000000000001`, school_id: sid, name: `Fixed Lab ${i}`, lab_type: 'fixed', lab_number: i })
        labIdx++
      }
      for (let i = 1; i <= 5; i++) {
        labsData.push({ id: `d${String(labIdx).padStart(7,'0')}-0000-0000-0000-000000000001`, school_id: sid, name: `Mobile Lab ${i}`, lab_type: 'mobile', lab_number: i })
        labIdx++
      }
    }
    await supabase.from('labs').upsert(labsData, { onConflict: 'id' })

    // Seed facilitators
    await supabase.from('facilitators').upsert([
      { id: 'e1000000-0000-0000-0000-000000000001', email: 'thandi.dlamini@school.za', first_name: 'Thandi', last_name: 'Dlamini', school_id: 'c1000000-0000-0000-0000-000000000001', status: 'active', start_date: '2024-01-15', city: 'Soweto', phone: '0711234567' },
      { id: 'e1000000-0000-0000-0000-000000000002', email: 'sipho.nkosi@school.za', first_name: 'Sipho', last_name: 'Nkosi', school_id: 'c1000000-0000-0000-0000-000000000001', status: 'active', start_date: '2024-02-01', city: 'Soweto', phone: '0722345678' },
      { id: 'e1000000-0000-0000-0000-000000000003', email: 'nomsa.khumalo@school.za', first_name: 'Nomsa', last_name: 'Khumalo', school_id: 'c1000000-0000-0000-0000-000000000002', status: 'active', start_date: '2024-01-20', city: 'Langa', phone: '0733456789' },
      { id: 'e1000000-0000-0000-0000-000000000004', email: 'lungelo.zulu@school.za', first_name: 'Lungelo', last_name: 'Zulu', school_id: 'c1000000-0000-0000-0000-000000000002', status: 'active', start_date: '2024-03-01', city: 'Langa', phone: '0744567890' },
      { id: 'e1000000-0000-0000-0000-000000000005', email: 'ayanda.mthembu@school.za', first_name: 'Ayanda', last_name: 'Mthembu', school_id: 'c1000000-0000-0000-0000-000000000003', status: 'active', start_date: '2024-02-15', city: 'Umlazi', phone: '0755678901' },
      { id: 'e1000000-0000-0000-0000-000000000006', email: 'tom.brown@school.za', first_name: 'Tom', last_name: 'Brown', school_id: 'c1000000-0000-0000-0000-000000000001', status: 'active', start_date: '2024-01-10', city: 'Soweto', phone: '0766789012' },
      { id: 'e1000000-0000-0000-0000-000000000007', email: 'sarah.mokoena@school.za', first_name: 'Sarah', last_name: 'Mokoena', school_id: 'c1000000-0000-0000-0000-000000000002', status: 'invited', start_date: '2024-04-01', city: 'Langa', phone: '0777890123' },
      { id: 'e1000000-0000-0000-0000-000000000008', email: 'james.sithole@school.za', first_name: 'James', last_name: 'Sithole', school_id: 'c1000000-0000-0000-0000-000000000003', status: 'pending_approval', start_date: '2024-04-15', city: 'Umlazi', phone: '0788901234' },
    ], { onConflict: 'id' })

    // Seed lesson sessions for the past 30 days
    const today = new Date()
    const sessions = []
    const facilitatorData = [
      { id: 'e1000000-0000-0000-0000-000000000001', schoolId: 'c1000000-0000-0000-0000-000000000001', passwordLogins: 3 },  // green
      { id: 'e1000000-0000-0000-0000-000000000002', schoolId: 'c1000000-0000-0000-0000-000000000001', passwordLogins: 7 },  // yellow
      { id: 'e1000000-0000-0000-0000-000000000003', schoolId: 'c1000000-0000-0000-0000-000000000002', passwordLogins: 12 }, // red
      { id: 'e1000000-0000-0000-0000-000000000004', schoolId: 'c1000000-0000-0000-0000-000000000002', passwordLogins: 2 },
      { id: 'e1000000-0000-0000-0000-000000000005', schoolId: 'c1000000-0000-0000-0000-000000000003', passwordLogins: 5 },
      { id: 'e1000000-0000-0000-0000-000000000006', schoolId: 'c1000000-0000-0000-0000-000000000001', passwordLogins: 15 }, // red
    ]

    const labIds = ['d0000001-0000-0000-0000-000000000001','d0000002-0000-0000-0000-000000000001','d0000003-0000-0000-0000-000000000001']
    const grades = ['Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8']
    const startMethods = ['face_scan', 'face_scan', 'face_scan', 'password', 'face_scan']
    const endMethods = ['face_scan', 'face_scan', 'password', 'system', 'face_scan']
    const locationStatuses = ['ok', 'ok', 'ok', 'mismatch', 'ok']
    const mismatchMeters = [null, null, null, 250, null]

    let sessionIdx = 1
    for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
      const date = new Date(today)
      date.setDate(date.getDate() - dayOffset)
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue
      const dateStr = date.toISOString().split('T')[0]

      for (const fac of facilitatorData) {
        const startMethodIdx = Math.min(sessionIdx % 5, 4)
        const usePassword = sessionIdx % 5 === 3

        // Determine auth methods based on target password login count
        let startMethod = 'face_scan'
        let endMethod = 'face_scan'

        // Distribute password logins
        const pwdThreshold = fac.passwordLogins
        if (dayOffset < pwdThreshold) {
          startMethod = 'password'
          endMethod = 'face_scan'
        }

        const loginHour = 8 + (sessionIdx % 3)
        const loginMin = (sessionIdx * 7) % 60
        const durationMin = 35 + (sessionIdx % 20) // 35-54 min (always ≤55)

        const loginAt = new Date(date)
        loginAt.setHours(loginHour, loginMin, 0, 0)
        const logoutAt = new Date(loginAt)
        logoutAt.setMinutes(logoutAt.getMinutes() + durationMin)

        // Determine status
        let status = 'lesson_end_face_scan'
        if (startMethod === 'password') status = 'lesson_start_password'
        if (endMethod === 'system') status = 'lesson_end_system'
        if (startMethod === 'face_scan' && endMethod === 'face_scan') status = 'lesson_end_face_scan'
        if (startMethod === 'face_scan' && endMethod === 'password') status = 'lesson_end_password'
        if (startMethod === 'password' && endMethod === 'face_scan') status = 'lesson_end_face_scan'

        const locStatus = (fac.id === 'e1000000-0000-0000-0000-000000000003' && dayOffset < 3) ? 'mismatch' : 'ok'
        const locMeters = locStatus === 'mismatch' ? [250, 500, 2000][dayOffset % 3] : null

        sessions.push({
          id: `f${String(sessionIdx).padStart(7,'0')}-0000-0000-0000-000000000001`,
          facilitator_id: fac.id,
          school_id: fac.schoolId,
          lab_id: labIds[sessionIdx % 3],
          grade: grades[sessionIdx % 5],
          lesson_title: `Computer Literacy ${sessionIdx % 10 + 1}`,
          start_auth_method: startMethod,
          end_auth_method: endMethod,
          start_location_status: locStatus,
          end_location_status: 'ok',
          start_location_mismatch_meters: locMeters,
          login_at: loginAt.toISOString(),
          logout_at: logoutAt.toISOString(),
          lesson_date: dateStr,
          status: status,
        })
        sessionIdx++
      }
    }

    // Also add today's sessions with various statuses
    const todayStr = today.toISOString().split('T')[0]
    sessions.push(
      { id: `f9990001-0000-0000-0000-000000000001`, facilitator_id: 'e1000000-0000-0000-0000-000000000001', school_id: 'c1000000-0000-0000-0000-000000000001', lab_id: 'd0000001-0000-0000-0000-000000000001', grade: 'Grade 6', lesson_title: 'Computer Literacy Today', start_auth_method: 'face_scan', end_auth_method: null, start_location_status: 'ok', login_at: new Date().toISOString(), logout_at: null, lesson_date: todayStr, status: 'lesson_start_face_scan' },
      { id: `f9990002-0000-0000-0000-000000000001`, facilitator_id: 'e1000000-0000-0000-0000-000000000002', school_id: 'c1000000-0000-0000-0000-000000000001', lab_id: 'd0000002-0000-0000-0000-000000000001', grade: 'Grade 7', lesson_title: 'Digital Skills Today', start_auth_method: 'password', end_auth_method: null, start_location_status: 'ok', login_at: new Date().toISOString(), logout_at: null, lesson_date: todayStr, status: 'lesson_start_password' },
      { id: `f9990003-0000-0000-0000-000000000001`, facilitator_id: 'e1000000-0000-0000-0000-000000000005', school_id: 'c1000000-0000-0000-0000-000000000003', lab_id: null, grade: 'Grade 5', lesson_title: 'Tech Basics', start_auth_method: null, end_auth_method: null, start_location_status: 'ok', login_at: null, logout_at: null, lesson_date: todayStr, status: 'not_started' },
    )

    // Insert in batches
    for (let i = 0; i < sessions.length; i += 50) {
      const batch = sessions.slice(i, i + 50)
      const { error } = await supabase.from('lesson_sessions').upsert(batch, { onConflict: 'id' })
      if (error) console.error('Session batch error:', error.message)
    }

    // Seed timetable entries
    const timetableEntries = []
    let ttIdx = 1
    for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
      const date = new Date(today)
      date.setDate(date.getDate() - dayOffset + 7) // upcoming too
      if (date.getDay() === 0 || date.getDay() === 6) continue
      const dateStr = date.toISOString().split('T')[0]

      for (const fac of facilitatorData.slice(0, 4)) {
        timetableEntries.push({
          id: `g${String(ttIdx).padStart(7,'0')}-0000-0000-0000-000000000001`,
          school_id: fac.schoolId,
          facilitator_id: fac.id,
          lab_id: labIds[ttIdx % 3],
          lesson_title: `Computer Literacy ${ttIdx % 10 + 1}`,
          grade: grades[ttIdx % 5],
          scheduled_date: dateStr,
          start_time: `0${8 + (ttIdx % 3)}:00`,
          end_time: `0${9 + (ttIdx % 3)}:00`,
          repeat_type: 'weekly',
        })
        ttIdx++
      }
    }

    for (let i = 0; i < timetableEntries.length; i += 50) {
      const batch = timetableEntries.slice(i, i + 50)
      await supabase.from('timetable_entries').upsert(batch, { onConflict: 'id' })
    }

    // Seed school visits
    const visitDate1 = new Date(today)
    visitDate1.setDate(visitDate1.getDate() - 7)
    const visitDate2 = new Date(today)
    visitDate2.setDate(visitDate2.getDate() + 3)

    await supabase.from('school_visits').upsert([
      { id: 'h1000000-0000-0000-0000-000000000001', school_id: 'c1000000-0000-0000-0000-000000000001', visit_date: visitDate1.toISOString().split('T')[0], visit_time: '09:00', status: 'completed', location_status: 'ok', general_observation: 'Learners were engaged throughout the session. Internet connectivity was stable.', started_at: visitDate1.toISOString(), completed_at: visitDate1.toISOString() },
      { id: 'h1000000-0000-0000-0000-000000000002', school_id: 'c1000000-0000-0000-0000-000000000002', visit_date: today.toISOString().split('T')[0], visit_time: '10:00', status: 'upcoming' },
      { id: 'h1000000-0000-0000-0000-000000000003', school_id: 'c1000000-0000-0000-0000-000000000003', visit_date: visitDate2.toISOString().split('T')[0], visit_time: '11:00', status: 'upcoming' },
    ], { onConflict: 'id' })

    // Seed visit facilitators
    await supabase.from('visit_facilitators').upsert([
      { id: 'i1000000-0000-0000-0000-000000000001', visit_id: 'h1000000-0000-0000-0000-000000000001', facilitator_id: 'e1000000-0000-0000-0000-000000000001', status: 'checked' },
      { id: 'i1000000-0000-0000-0000-000000000002', visit_id: 'h1000000-0000-0000-0000-000000000001', facilitator_id: 'e1000000-0000-0000-0000-000000000002', status: 'checked' },
      { id: 'i1000000-0000-0000-0000-000000000003', visit_id: 'h1000000-0000-0000-0000-000000000002', facilitator_id: 'e1000000-0000-0000-0000-000000000003', status: 'pending' },
      { id: 'i1000000-0000-0000-0000-000000000004', visit_id: 'h1000000-0000-0000-0000-000000000003', facilitator_id: 'e1000000-0000-0000-0000-000000000005', status: 'pending' },
    ], { onConflict: 'id' })

    // Seed absence requests
    await supabase.from('absence_requests').upsert([
      { id: 'j1000000-0000-0000-0000-000000000001', facilitator_id: 'e1000000-0000-0000-0000-000000000001', school_id: 'c1000000-0000-0000-0000-000000000001', leave_type: 'sick_leave', date_from: '2026-04-14', date_to: '2026-04-15', comment: 'Flu and fever, doctor recommended 2 days rest.', status: 'approved' },
      { id: 'j1000000-0000-0000-0000-000000000002', facilitator_id: 'e1000000-0000-0000-0000-000000000002', school_id: 'c1000000-0000-0000-0000-000000000001', leave_type: 'vacation', date_from: '2026-05-01', date_to: '2026-05-05', comment: 'Family vacation planned for the school break.', status: 'pending' },
      { id: 'j1000000-0000-0000-0000-000000000003', facilitator_id: 'e1000000-0000-0000-0000-000000000003', school_id: 'c1000000-0000-0000-0000-000000000002', leave_type: 'family_responsibility', date_from: '2026-04-20', date_to: '2026-04-20', comment: 'Child hospital appointment.', status: 'approved' },
      { id: 'j1000000-0000-0000-0000-000000000004', facilitator_id: 'e1000000-0000-0000-0000-000000000004', school_id: 'c1000000-0000-0000-0000-000000000002', leave_type: 'pto', date_from: '2026-05-10', date_to: '2026-05-12', comment: 'Personal time off requested.', status: 'rejected', rejection_reason: 'Insufficient notice period. Please apply at least 2 weeks in advance.' },
      { id: 'j1000000-0000-0000-0000-000000000005', facilitator_id: 'e1000000-0000-0000-0000-000000000005', school_id: 'c1000000-0000-0000-0000-000000000003', leave_type: 'sick_leave', date_from: '2026-04-22', date_to: '2026-04-23', comment: 'Back pain, cannot stand for extended periods.', status: 'pending' },
    ], { onConflict: 'id' })

    // Seed alerts
    await supabase.from('alerts').upsert([
      { id: 'k1000000-0000-0000-0000-000000000001', facilitator_id: 'e1000000-0000-0000-0000-000000000002', school_id: 'c1000000-0000-0000-0000-000000000001', alert_type: 'lesson_skipped', description: 'Sipho Nkosi skipped scheduled lesson on Monday at 09:00 (Grade 7)', is_read: false },
      { id: 'k1000000-0000-0000-0000-000000000002', facilitator_id: 'e1000000-0000-0000-0000-000000000003', school_id: 'c1000000-0000-0000-0000-000000000002', alert_type: 'wrong_location_start', description: 'Nomsa Khumalo started lesson from wrong location (500m mismatch) at Langa High School', is_read: false },
      { id: 'k1000000-0000-0000-0000-000000000003', facilitator_id: 'e1000000-0000-0000-0000-000000000006', school_id: 'c1000000-0000-0000-0000-000000000001', alert_type: 'late_start', description: 'Tom Brown started lesson 20 minutes late at Soweto Primary School', is_read: false },
    ], { onConflict: 'id' })

    return NextResponse.json({ success: true, message: 'Database seeded successfully!' })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
