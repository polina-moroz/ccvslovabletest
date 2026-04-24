export type School = { id: string; name: string; latitude: number | null; longitude: number | null; address?: string; city?: string }
export type Facilitator = {
  id: string; email: string; first_name: string; last_name: string; phone?: string
  school_id: string; pl_id?: string; status: string; start_date?: string
  province_id?: string; district_id?: string; city?: string; street?: string; zip?: string
}
export type LessonSession = {
  id: string; facilitator_id: string; school_id: string; lab_id?: string
  grade?: string; lesson_title?: string
  start_auth_method?: string; end_auth_method?: string
  start_location_status?: string; end_location_status?: string
  start_location_mismatch_meters?: number; end_location_mismatch_meters?: number
  start_location_photo_url?: string; end_location_photo_url?: string
  login_at?: string; logout_at?: string; lesson_date: string; status: string
}
export type TimetableEntry = {
  id: string; school_id: string; facilitator_id: string; lab_id?: string
  lesson_title?: string; grade?: string
  scheduled_date: string; start_time: string; end_time: string
  repeat_type?: string; repeat_end_date?: string
}
export type Visit = {
  id: string; pl_id: string; school_id: string; visit_date: string; visit_time?: string
  status: string; start_auth_method?: string; end_auth_method?: string
  location_status?: string; location_photo_url?: string
  general_observation?: string; started_at?: string; completed_at?: string
}
export type AbsenceRequest = {
  id: string; facilitator_id: string; school_id: string; leave_type: string
  date_from: string; date_to: string; comment: string; document_url?: string
  status: string; rejection_reason?: string; created_at: string
}
export type Alert = { id: string; facilitator_id?: string; school_id?: string; alert_type: string; description?: string; created_at: string; is_read: boolean }
