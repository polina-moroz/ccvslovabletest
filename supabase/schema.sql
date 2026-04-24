-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Provinces
CREATE TABLE IF NOT EXISTS provinces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE
);

-- Districts
CREATE TABLE IF NOT EXISTS districts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  province_id UUID REFERENCES provinces(id)
);

-- Schools
CREATE TABLE IF NOT EXISTS schools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  district_id UUID REFERENCES districts(id),
  province_id UUID REFERENCES provinces(id),
  address TEXT,
  city TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  secondary_phone TEXT,
  role TEXT NOT NULL DEFAULT 'pl' CHECK (role IN ('pl', 'admin')),
  avatar_url TEXT,
  status TEXT DEFAULT 'active',
  province_id UUID REFERENCES provinces(id),
  district_id UUID REFERENCES districts(id),
  city TEXT,
  street TEXT,
  zip TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PL assigned schools
CREATE TABLE IF NOT EXISTS pl_schools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pl_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  UNIQUE(pl_id, school_id)
);

-- Facilitators
CREATE TABLE IF NOT EXISTS facilitators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  school_id UUID REFERENCES schools(id),
  pl_id UUID REFERENCES profiles(id),
  status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'pending_approval', 'active', 'rejected')),
  start_date DATE,
  province_id UUID REFERENCES provinces(id),
  district_id UUID REFERENCES districts(id),
  city TEXT,
  street TEXT,
  zip TEXT,
  avatar_url TEXT,
  onboarding_doc_url TEXT,
  selfie_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Labs
CREATE TABLE IF NOT EXISTS labs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- e.g. "Fixed Lab 1", "Mobile Lab 3"
  lab_type TEXT NOT NULL CHECK (lab_type IN ('fixed', 'mobile')),
  lab_number INT NOT NULL
);

-- Timetable / Schedule entries
CREATE TABLE IF NOT EXISTS timetable_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id),
  facilitator_id UUID REFERENCES facilitators(id),
  lab_id UUID REFERENCES labs(id),
  lesson_title TEXT,
  grade TEXT,
  scheduled_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  repeat_type TEXT DEFAULT 'none' CHECK (repeat_type IN ('none', 'daily', 'weekly')),
  repeat_end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lesson sessions (actual lesson activity logs)
CREATE TABLE IF NOT EXISTS lesson_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timetable_entry_id UUID REFERENCES timetable_entries(id),
  facilitator_id UUID REFERENCES facilitators(id),
  school_id UUID REFERENCES schools(id),
  lab_id UUID REFERENCES labs(id),
  grade TEXT,
  lesson_title TEXT,
  start_auth_method TEXT CHECK (start_auth_method IN ('face_scan', 'password')),
  end_auth_method TEXT CHECK (end_auth_method IN ('face_scan', 'password', 'system')),
  start_location_status TEXT DEFAULT 'ok' CHECK (start_location_status IN ('ok', 'mismatch')),
  end_location_status TEXT CHECK (end_location_status IN ('ok', 'mismatch')),
  start_location_mismatch_meters INT,
  end_location_mismatch_meters INT,
  start_location_photo_url TEXT,
  end_location_photo_url TEXT,
  login_at TIMESTAMPTZ,
  logout_at TIMESTAMPTZ,
  lesson_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN (
    'lesson_start_face_scan', 'lesson_start_password',
    'lesson_end_face_scan', 'lesson_end_password',
    'lesson_end_system', 'not_started'
  )),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- School Visits
CREATE TABLE IF NOT EXISTS school_visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pl_id UUID REFERENCES profiles(id),
  school_id UUID REFERENCES schools(id),
  visit_date DATE NOT NULL,
  visit_time TIME,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'in_progress', 'completed', 'incomplete')),
  start_auth_method TEXT CHECK (start_auth_method IN ('face_scan', 'password')),
  end_auth_method TEXT CHECK (end_auth_method IN ('face_scan', 'password')),
  location_status TEXT CHECK (location_status IN ('ok', 'mismatch')),
  location_photo_url TEXT,
  general_observation TEXT,
  equipment_summary JSONB,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  stop_reason TEXT,
  next_visit_scheduled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Visit facilitators (which facilitators are in a visit)
CREATE TABLE IF NOT EXISTS visit_facilitators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  visit_id UUID REFERENCES school_visits(id) ON DELETE CASCADE,
  facilitator_id UUID REFERENCES facilitators(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'checked', 'not_scheduled')),
  checklist JSONB,
  working_devices INT,
  broken_devices INT,
  working_headphones INT,
  broken_headphones INT,
  class_photo_url TEXT,
  notes TEXT,
  classroom_location TEXT
);

-- Visit meetings
CREATE TABLE IF NOT EXISTS visit_meetings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  visit_id UUID REFERENCES school_visits(id) ON DELETE CASCADE,
  person_type TEXT NOT NULL CHECK (person_type IN ('principal', 'vice_principal', 'other')),
  person_name TEXT,
  person_contact TEXT,
  summary TEXT
);

-- Visit incidents
CREATE TABLE IF NOT EXISTS visit_incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  visit_id UUID REFERENCES school_visits(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  photo_url TEXT
);

-- Absence / Ticket requests
CREATE TABLE IF NOT EXISTS absence_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  facilitator_id UUID REFERENCES facilitators(id),
  school_id UUID REFERENCES schools(id),
  leave_type TEXT NOT NULL CHECK (leave_type IN ('sick_leave', 'vacation', 'pto', 'family_responsibility')),
  date_from DATE NOT NULL,
  date_to DATE NOT NULL,
  comment TEXT NOT NULL,
  document_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  facilitator_id UUID REFERENCES facilitators(id),
  school_id UUID REFERENCES schools(id),
  alert_type TEXT NOT NULL CHECK (alert_type IN ('lesson_skipped', 'late_start', 'wrong_location_start', 'wrong_location_end')),
  session_id UUID REFERENCES lesson_sessions(id),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  is_read BOOLEAN DEFAULT false
);

-- RLS policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilitators ENABLE ROW LEVEL SECURITY;
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE absence_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all schools
CREATE POLICY "Authenticated read schools" ON schools FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read facilitators" ON facilitators FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read lessons" ON lesson_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated manage lessons" ON lesson_sessions FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated read timetable" ON timetable_entries FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated manage timetable" ON timetable_entries FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated manage facilitators" ON facilitators FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated read visits" ON school_visits FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated manage visits" ON school_visits FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated read absence" ON absence_requests FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated manage absence" ON absence_requests FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated read alerts" ON alerts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated manage alerts" ON alerts FOR ALL TO authenticated USING (true);
CREATE POLICY "Users read own profile" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
