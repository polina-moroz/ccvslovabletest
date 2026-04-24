-- =============================================================
-- SEED DATA — Facilitator Tracker
-- Realistic South African data for testing
-- =============================================================

-- -----------------------------------------------------------------
-- PROVINCES
-- -----------------------------------------------------------------
INSERT INTO provinces (id, name) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Gauteng'),
  ('a1000000-0000-0000-0000-000000000002', 'Western Cape'),
  ('a1000000-0000-0000-0000-000000000003', 'KwaZulu-Natal')
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- DISTRICTS
-- -----------------------------------------------------------------
INSERT INTO districts (id, name, province_id) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'Johannesburg North', 'a1000000-0000-0000-0000-000000000001'),
  ('b1000000-0000-0000-0000-000000000002', 'Cape Winelands', 'a1000000-0000-0000-0000-000000000002'),
  ('b1000000-0000-0000-0000-000000000003', 'eThekwini', 'a1000000-0000-0000-0000-000000000003')
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- SCHOOLS (3 schools)
-- -----------------------------------------------------------------
INSERT INTO schools (id, name, district_id, province_id, address, city, latitude, longitude) VALUES
  (
    'c1000000-0000-0000-0000-000000000001',
    'Soweto Primary School',
    'b1000000-0000-0000-0000-000000000001',
    'a1000000-0000-0000-0000-000000000001',
    '12 Vilakazi Street',
    'Soweto',
    -26.2678,
    27.8585
  ),
  (
    'c1000000-0000-0000-0000-000000000002',
    'Langa High School',
    'b1000000-0000-0000-0000-000000000002',
    'a1000000-0000-0000-0000-000000000002',
    '5 Washington Street',
    'Langa',
    -33.9415,
    18.5278
  ),
  (
    'c1000000-0000-0000-0000-000000000003',
    'Umlazi Comprehensive School',
    'b1000000-0000-0000-0000-000000000003',
    'a1000000-0000-0000-0000-000000000003',
    '88 Gwala Road',
    'Umlazi',
    -29.9742,
    30.8800
  )
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- LABS — 3 fixed + 2 mobile per school (total 15 labs)
-- -----------------------------------------------------------------

-- School 1: Soweto Primary
INSERT INTO labs (id, school_id, name, lab_type, lab_number) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Fixed Lab 1',  'fixed',  1),
  ('d1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'Fixed Lab 2',  'fixed',  2),
  ('d1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000001', 'Fixed Lab 3',  'fixed',  3),
  ('d1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000001', 'Mobile Lab 1', 'mobile', 1),
  ('d1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000001', 'Mobile Lab 2', 'mobile', 2)
ON CONFLICT DO NOTHING;

-- School 2: Langa High
INSERT INTO labs (id, school_id, name, lab_type, lab_number) VALUES
  ('d1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000002', 'Fixed Lab 1',  'fixed',  1),
  ('d1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000002', 'Fixed Lab 2',  'fixed',  2),
  ('d1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000002', 'Fixed Lab 3',  'fixed',  3),
  ('d1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000002', 'Mobile Lab 1', 'mobile', 1),
  ('d1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000002', 'Mobile Lab 2', 'mobile', 2)
ON CONFLICT DO NOTHING;

-- School 3: Umlazi Comprehensive
INSERT INTO labs (id, school_id, name, lab_type, lab_number) VALUES
  ('d1000000-0000-0000-0000-000000000011', 'c1000000-0000-0000-0000-000000000003', 'Fixed Lab 1',  'fixed',  1),
  ('d1000000-0000-0000-0000-000000000012', 'c1000000-0000-0000-0000-000000000003', 'Fixed Lab 2',  'fixed',  2),
  ('d1000000-0000-0000-0000-000000000013', 'c1000000-0000-0000-0000-000000000003', 'Fixed Lab 3',  'fixed',  3),
  ('d1000000-0000-0000-0000-000000000014', 'c1000000-0000-0000-0000-000000000003', 'Mobile Lab 1', 'mobile', 1),
  ('d1000000-0000-0000-0000-000000000015', 'c1000000-0000-0000-0000-000000000003', 'Mobile Lab 2', 'mobile', 2)
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- FACILITATORS (8 active, realistic SA names)
-- No pl_id since profiles require auth.users entries
-- -----------------------------------------------------------------
INSERT INTO facilitators (id, email, first_name, last_name, phone, school_id, status, start_date, province_id, district_id, city) VALUES
  -- School 1: Soweto — 3 facilitators
  (
    'e1000000-0000-0000-0000-000000000001',
    'thandi.dlamini@school.co.za',
    'Thandi', 'Dlamini',
    '0711234567',
    'c1000000-0000-0000-0000-000000000001',
    'active',
    '2024-01-15',
    'a1000000-0000-0000-0000-000000000001',
    'b1000000-0000-0000-0000-000000000001',
    'Soweto'
  ),
  (
    'e1000000-0000-0000-0000-000000000002',
    'sipho.nkosi@school.co.za',
    'Sipho', 'Nkosi',
    '0729876543',
    'c1000000-0000-0000-0000-000000000001',
    'active',
    '2024-01-15',
    'a1000000-0000-0000-0000-000000000001',
    'b1000000-0000-0000-0000-000000000001',
    'Soweto'
  ),
  (
    'e1000000-0000-0000-0000-000000000003',
    'nomsa.khumalo@school.co.za',
    'Nomsa', 'Khumalo',
    '0733456789',
    'c1000000-0000-0000-0000-000000000001',
    'active',
    '2024-02-01',
    'a1000000-0000-0000-0000-000000000001',
    'b1000000-0000-0000-0000-000000000001',
    'Soweto'
  ),
  -- School 2: Langa — 3 facilitators
  (
    'e1000000-0000-0000-0000-000000000004',
    'ayanda.botha@school.co.za',
    'Ayanda', 'Botha',
    '0741122334',
    'c1000000-0000-0000-0000-000000000002',
    'active',
    '2024-01-20',
    'a1000000-0000-0000-0000-000000000002',
    'b1000000-0000-0000-0000-000000000002',
    'Langa'
  ),
  (
    'e1000000-0000-0000-0000-000000000005',
    'lerato.mokoena@school.co.za',
    'Lerato', 'Mokoena',
    '0752233445',
    'c1000000-0000-0000-0000-000000000002',
    'active',
    '2024-01-20',
    'a1000000-0000-0000-0000-000000000002',
    'b1000000-0000-0000-0000-000000000002',
    'Langa'
  ),
  (
    'e1000000-0000-0000-0000-000000000006',
    'kabelo.sithole@school.co.za',
    'Kabelo', 'Sithole',
    '0763344556',
    'c1000000-0000-0000-0000-000000000002',
    'active',
    '2024-02-10',
    'a1000000-0000-0000-0000-000000000002',
    'b1000000-0000-0000-0000-000000000002',
    'Langa'
  ),
  -- School 3: Umlazi — 2 facilitators
  (
    'e1000000-0000-0000-0000-000000000007',
    'zanele.mthembu@school.co.za',
    'Zanele', 'Mthembu',
    '0774455667',
    'c1000000-0000-0000-0000-000000000003',
    'active',
    '2024-01-10',
    'a1000000-0000-0000-0000-000000000003',
    'b1000000-0000-0000-0000-000000000003',
    'Umlazi'
  ),
  (
    'e1000000-0000-0000-0000-000000000008',
    'bongani.zulu@school.co.za',
    'Bongani', 'Zulu',
    '0785566778',
    'c1000000-0000-0000-0000-000000000003',
    'active',
    '2024-01-10',
    'a1000000-0000-0000-0000-000000000003',
    'b1000000-0000-0000-0000-000000000003',
    'Umlazi'
  )
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- TIMETABLE ENTRIES — past month (2026-03-24 to 2026-04-24)
-- Each facilitator has weekly slots
-- -----------------------------------------------------------------
INSERT INTO timetable_entries (id, school_id, facilitator_id, lab_id, lesson_title, grade, scheduled_date, start_time, end_time, repeat_type) VALUES
  -- Thandi Dlamini — Fixed Lab 1, Monday lessons
  ('f1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'Introduction to Computers', 'Grade 4', '2026-03-24', '08:00', '08:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'Introduction to Computers', 'Grade 4', '2026-03-31', '08:00', '08:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'Introduction to Computers', 'Grade 4', '2026-04-07', '08:00', '08:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'Introduction to Computers', 'Grade 4', '2026-04-14', '08:00', '08:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'Introduction to Computers', 'Grade 4', '2026-04-22', '08:00', '08:55', 'weekly'),
  -- Sipho Nkosi — Fixed Lab 2, Tuesday lessons
  ('f1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000002', 'Basic Typing Skills', 'Grade 5', '2026-03-25', '09:00', '09:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000002', 'Basic Typing Skills', 'Grade 5', '2026-04-01', '09:00', '09:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000002', 'Basic Typing Skills', 'Grade 5', '2026-04-08', '09:00', '09:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000002', 'Basic Typing Skills', 'Grade 5', '2026-04-15', '09:00', '09:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000002', 'Basic Typing Skills', 'Grade 5', '2026-04-22', '09:00', '09:55', 'weekly'),
  -- Nomsa Khumalo — Mobile Lab 1, Wednesday lessons
  ('f1000000-0000-0000-0000-000000000011', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000004', 'Internet Safety', 'Grade 6', '2026-03-26', '10:00', '10:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000012', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000004', 'Internet Safety', 'Grade 6', '2026-04-02', '10:00', '10:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000013', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000004', 'Internet Safety', 'Grade 6', '2026-04-09', '10:00', '10:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000014', 'c1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000004', 'Internet Safety', 'Grade 6', '2026-04-16', '10:00', '10:55', 'weekly'),
  -- Ayanda Botha — Fixed Lab 1 Langa, Monday lessons
  ('f1000000-0000-0000-0000-000000000015', 'c1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0000-000000000006', 'Spreadsheets Basics', 'Grade 9', '2026-03-24', '08:00', '08:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000016', 'c1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0000-000000000006', 'Spreadsheets Basics', 'Grade 9', '2026-03-31', '08:00', '08:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000017', 'c1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0000-000000000006', 'Spreadsheets Basics', 'Grade 9', '2026-04-07', '08:00', '08:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000018', 'c1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0000-000000000006', 'Spreadsheets Basics', 'Grade 9', '2026-04-14', '08:00', '08:55', 'weekly'),
  -- Lerato Mokoena — Fixed Lab 2 Langa, Thursday lessons
  ('f1000000-0000-0000-0000-000000000019', 'c1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000007', 'Word Processing', 'Grade 10', '2026-03-27', '11:00', '11:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000020', 'c1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000007', 'Word Processing', 'Grade 10', '2026-04-03', '11:00', '11:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000021', 'c1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000007', 'Word Processing', 'Grade 10', '2026-04-10', '11:00', '11:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000022', 'c1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000007', 'Word Processing', 'Grade 10', '2026-04-17', '11:00', '11:55', 'weekly'),
  -- Zanele Mthembu — Fixed Lab 1 Umlazi, Tuesday
  ('f1000000-0000-0000-0000-000000000023', 'c1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000007', 'd1000000-0000-0000-0000-000000000011', 'Coding Fundamentals', 'Grade 7', '2026-03-25', '13:00', '13:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000024', 'c1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000007', 'd1000000-0000-0000-0000-000000000011', 'Coding Fundamentals', 'Grade 7', '2026-04-01', '13:00', '13:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000025', 'c1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000007', 'd1000000-0000-0000-0000-000000000011', 'Coding Fundamentals', 'Grade 7', '2026-04-08', '13:00', '13:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000026', 'c1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000007', 'd1000000-0000-0000-0000-000000000011', 'Coding Fundamentals', 'Grade 7', '2026-04-15', '13:00', '13:55', 'weekly'),
  -- Bongani Zulu — Mobile Lab 1 Umlazi, Friday
  ('f1000000-0000-0000-0000-000000000027', 'c1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000008', 'd1000000-0000-0000-0000-000000000014', 'Digital Literacy', 'Grade 8', '2026-03-28', '14:00', '14:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000028', 'c1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000008', 'd1000000-0000-0000-0000-000000000014', 'Digital Literacy', 'Grade 8', '2026-04-04', '14:00', '14:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000029', 'c1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000008', 'd1000000-0000-0000-0000-000000000014', 'Digital Literacy', 'Grade 8', '2026-04-11', '14:00', '14:55', 'weekly'),
  ('f1000000-0000-0000-0000-000000000030', 'c1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000008', 'd1000000-0000-0000-0000-000000000014', 'Digital Literacy', 'Grade 8', '2026-04-22', '14:00', '14:55', 'weekly')
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- LESSON SESSIONS
-- Rules:
--   • max 55 min (system auto-ends at exactly 55 min)
--   • Various statuses
--   • Thandi: mostly face_scan (low password count — green)
--   • Sipho: 7 password logins (yellow: 5-10)
--   • Nomsa: 12 password logins (red: >10)
--   • Some location mismatches with realistic meter distances
-- -----------------------------------------------------------------

-- ---- THANDI DLAMINI sessions (face_scan dominant, low password, green) ----
INSERT INTO lesson_sessions (id, timetable_entry_id, facilitator_id, school_id, lab_id, grade, lesson_title, start_auth_method, end_auth_method, start_location_status, end_location_status, login_at, logout_at, lesson_date, status) VALUES
  (
    '11000000-0000-0000-0000-000000000001',
    'f1000000-0000-0000-0000-000000000001',
    'e1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000001',
    'Grade 4', 'Introduction to Computers',
    'face_scan', 'face_scan', 'ok', 'ok',
    '2026-03-24 08:02:00+02', '2026-03-24 08:54:00+02',
    '2026-03-24', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000002',
    'f1000000-0000-0000-0000-000000000002',
    'e1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000001',
    'Grade 4', 'Introduction to Computers',
    'face_scan', 'system', 'ok', NULL,
    '2026-03-31 08:01:00+02', '2026-03-31 08:56:00+02',
    '2026-03-31', 'lesson_end_system'
  ),
  (
    '11000000-0000-0000-0000-000000000003',
    'f1000000-0000-0000-0000-000000000003',
    'e1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000001',
    'Grade 4', 'Introduction to Computers',
    'face_scan', 'face_scan', 'ok', 'ok',
    '2026-04-07 08:03:00+02', '2026-04-07 08:50:00+02',
    '2026-04-07', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000004',
    'f1000000-0000-0000-0000-000000000004',
    'e1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000001',
    'Grade 4', 'Introduction to Computers',
    'password', 'face_scan', 'ok', 'ok',
    '2026-04-14 08:05:00+02', '2026-04-14 08:52:00+02',
    '2026-04-14', 'lesson_end_face_scan'
  ),
  -- Thandi: skipped one session (not_started)
  (
    '11000000-0000-0000-0000-000000000005',
    'f1000000-0000-0000-0000-000000000005',
    'e1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000001',
    'Grade 4', 'Introduction to Computers',
    NULL, NULL, NULL, NULL,
    NULL, NULL,
    '2026-04-22', 'not_started'
  )
ON CONFLICT DO NOTHING;

-- ---- SIPHO NKOSI sessions (7 password logins — yellow highlight) ----
INSERT INTO lesson_sessions (id, timetable_entry_id, facilitator_id, school_id, lab_id, grade, lesson_title, start_auth_method, end_auth_method, start_location_status, end_location_status, start_location_mismatch_meters, login_at, logout_at, lesson_date, status) VALUES
  (
    '11000000-0000-0000-0000-000000000006',
    'f1000000-0000-0000-0000-000000000006',
    'e1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000002',
    'Grade 5', 'Basic Typing Skills',
    'password', 'face_scan', 'ok', 'ok', NULL,
    '2026-03-25 09:04:00+02', '2026-03-25 09:53:00+02',
    '2026-03-25', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000007',
    'f1000000-0000-0000-0000-000000000007',
    'e1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000002',
    'Grade 5', 'Basic Typing Skills',
    'password', 'password', 'mismatch', 'ok', 250,
    '2026-04-01 09:06:00+02', '2026-04-01 09:55:00+02',
    '2026-04-01', 'lesson_end_password'
  ),
  (
    '11000000-0000-0000-0000-000000000008',
    'f1000000-0000-0000-0000-000000000008',
    'e1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000002',
    'Grade 5', 'Basic Typing Skills',
    'password', 'system', 'ok', NULL, NULL,
    '2026-04-08 09:01:00+02', '2026-04-08 09:56:00+02',
    '2026-04-08', 'lesson_end_system'
  ),
  (
    '11000000-0000-0000-0000-000000000009',
    'f1000000-0000-0000-0000-000000000009',
    'e1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000002',
    'Grade 5', 'Basic Typing Skills',
    'password', 'face_scan', 'ok', 'ok', NULL,
    '2026-04-15 09:03:00+02', '2026-04-15 09:51:00+02',
    '2026-04-15', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000010',
    'f1000000-0000-0000-0000-000000000010',
    'e1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000002',
    'Grade 5', 'Basic Typing Skills',
    'password', 'password', 'ok', 'ok', NULL,
    '2026-04-22 09:07:00+02', '2026-04-22 09:54:00+02',
    '2026-04-22', 'lesson_end_password'
  )
ON CONFLICT DO NOTHING;

-- ---- NOMSA KHUMALO sessions (12 password logins — red highlight, location mismatches) ----
INSERT INTO lesson_sessions (id, timetable_entry_id, facilitator_id, school_id, lab_id, grade, lesson_title, start_auth_method, end_auth_method, start_location_status, end_location_status, start_location_mismatch_meters, end_location_mismatch_meters, login_at, logout_at, lesson_date, status) VALUES
  (
    '11000000-0000-0000-0000-000000000011',
    'f1000000-0000-0000-0000-000000000011',
    'e1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000004',
    'Grade 6', 'Internet Safety',
    'password', 'password', 'mismatch', 'mismatch', 500, 500,
    '2026-03-26 10:08:00+02', '2026-03-26 10:55:00+02',
    '2026-03-26', 'lesson_end_password'
  ),
  (
    '11000000-0000-0000-0000-000000000012',
    'f1000000-0000-0000-0000-000000000012',
    'e1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000004',
    'Grade 6', 'Internet Safety',
    'password', 'system', 'mismatch', NULL, 2000, NULL,
    '2026-04-02 10:11:00+02', '2026-04-02 11:06:00+02',
    '2026-04-02', 'lesson_end_system'
  ),
  (
    '11000000-0000-0000-0000-000000000013',
    'f1000000-0000-0000-0000-000000000013',
    'e1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000004',
    'Grade 6', 'Internet Safety',
    'password', 'password', 'ok', 'ok', NULL, NULL,
    '2026-04-09 10:05:00+02', '2026-04-09 10:52:00+02',
    '2026-04-09', 'lesson_end_password'
  ),
  (
    '11000000-0000-0000-0000-000000000014',
    'f1000000-0000-0000-0000-000000000014',
    'e1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000004',
    'Grade 6', 'Internet Safety',
    'password', 'face_scan', 'mismatch', 'ok', 250, NULL,
    '2026-04-16 10:09:00+02', '2026-04-16 10:57:00+02',
    '2026-04-16', 'lesson_end_face_scan'
  )
ON CONFLICT DO NOTHING;

-- ---- AYANDA BOTHA sessions (Langa, face_scan dominant, ok locations) ----
INSERT INTO lesson_sessions (id, timetable_entry_id, facilitator_id, school_id, lab_id, grade, lesson_title, start_auth_method, end_auth_method, start_location_status, end_location_status, login_at, logout_at, lesson_date, status) VALUES
  (
    '11000000-0000-0000-0000-000000000015',
    'f1000000-0000-0000-0000-000000000015',
    'e1000000-0000-0000-0000-000000000004',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000006',
    'Grade 9', 'Spreadsheets Basics',
    'face_scan', 'face_scan', 'ok', 'ok',
    '2026-03-24 08:01:00+02', '2026-03-24 08:53:00+02',
    '2026-03-24', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000016',
    'f1000000-0000-0000-0000-000000000016',
    'e1000000-0000-0000-0000-000000000004',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000006',
    'Grade 9', 'Spreadsheets Basics',
    'face_scan', 'system', 'ok', NULL,
    '2026-03-31 08:00:00+02', '2026-03-31 08:55:00+02',
    '2026-03-31', 'lesson_end_system'
  ),
  (
    '11000000-0000-0000-0000-000000000017',
    'f1000000-0000-0000-0000-000000000017',
    'e1000000-0000-0000-0000-000000000004',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000006',
    'Grade 9', 'Spreadsheets Basics',
    'face_scan', 'face_scan', 'ok', 'ok',
    '2026-04-07 08:02:00+02', '2026-04-07 08:51:00+02',
    '2026-04-07', 'lesson_end_face_scan'
  ),
  -- Skipped session
  (
    '11000000-0000-0000-0000-000000000018',
    'f1000000-0000-0000-0000-000000000018',
    'e1000000-0000-0000-0000-000000000004',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000006',
    'Grade 9', 'Spreadsheets Basics',
    NULL, NULL, NULL, NULL,
    NULL, NULL,
    '2026-04-14', 'not_started'
  )
ON CONFLICT DO NOTHING;

-- ---- LERATO MOKOENA sessions (Langa, mixed auth, 1 location mismatch) ----
INSERT INTO lesson_sessions (id, timetable_entry_id, facilitator_id, school_id, lab_id, grade, lesson_title, start_auth_method, end_auth_method, start_location_status, end_location_status, start_location_mismatch_meters, login_at, logout_at, lesson_date, status) VALUES
  (
    '11000000-0000-0000-0000-000000000019',
    'f1000000-0000-0000-0000-000000000019',
    'e1000000-0000-0000-0000-000000000005',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000007',
    'Grade 10', 'Word Processing',
    'face_scan', 'face_scan', 'ok', 'ok', NULL,
    '2026-03-27 11:02:00+02', '2026-03-27 11:54:00+02',
    '2026-03-27', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000020',
    'f1000000-0000-0000-0000-000000000020',
    'e1000000-0000-0000-0000-000000000005',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000007',
    'Grade 10', 'Word Processing',
    'password', 'face_scan', 'mismatch', 'ok', 500,
    '2026-04-03 11:10:00+02', '2026-04-03 11:57:00+02',
    '2026-04-03', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000021',
    'f1000000-0000-0000-0000-000000000021',
    'e1000000-0000-0000-0000-000000000005',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000007',
    'Grade 10', 'Word Processing',
    'face_scan', 'system', 'ok', NULL, NULL,
    '2026-04-10 11:01:00+02', '2026-04-10 11:56:00+02',
    '2026-04-10', 'lesson_end_system'
  ),
  (
    '11000000-0000-0000-0000-000000000022',
    'f1000000-0000-0000-0000-000000000022',
    'e1000000-0000-0000-0000-000000000005',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000007',
    'Grade 10', 'Word Processing',
    'face_scan', 'face_scan', 'ok', 'ok', NULL,
    '2026-04-17 11:03:00+02', '2026-04-17 11:50:00+02',
    '2026-04-17', 'lesson_end_face_scan'
  )
ON CONFLICT DO NOTHING;

-- ---- ZANELE MTHEMBU sessions (Umlazi, face_scan, good compliance) ----
INSERT INTO lesson_sessions (id, timetable_entry_id, facilitator_id, school_id, lab_id, grade, lesson_title, start_auth_method, end_auth_method, start_location_status, end_location_status, login_at, logout_at, lesson_date, status) VALUES
  (
    '11000000-0000-0000-0000-000000000023',
    'f1000000-0000-0000-0000-000000000023',
    'e1000000-0000-0000-0000-000000000007',
    'c1000000-0000-0000-0000-000000000003',
    'd1000000-0000-0000-0000-000000000011',
    'Grade 7', 'Coding Fundamentals',
    'face_scan', 'face_scan', 'ok', 'ok',
    '2026-03-25 13:01:00+02', '2026-03-25 13:52:00+02',
    '2026-03-25', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000024',
    'f1000000-0000-0000-0000-000000000024',
    'e1000000-0000-0000-0000-000000000007',
    'c1000000-0000-0000-0000-000000000003',
    'd1000000-0000-0000-0000-000000000011',
    'Grade 7', 'Coding Fundamentals',
    'face_scan', 'face_scan', 'ok', 'ok',
    '2026-04-01 13:00:00+02', '2026-04-01 13:55:00+02',
    '2026-04-01', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000025',
    'f1000000-0000-0000-0000-000000000025',
    'e1000000-0000-0000-0000-000000000007',
    'c1000000-0000-0000-0000-000000000003',
    'd1000000-0000-0000-0000-000000000011',
    'Grade 7', 'Coding Fundamentals',
    'face_scan', 'system', 'ok', NULL,
    '2026-04-08 13:02:00+02', '2026-04-08 13:57:00+02',
    '2026-04-08', 'lesson_end_system'
  ),
  (
    '11000000-0000-0000-0000-000000000026',
    'f1000000-0000-0000-0000-000000000026',
    'e1000000-0000-0000-0000-000000000007',
    'c1000000-0000-0000-0000-000000000003',
    'd1000000-0000-0000-0000-000000000011',
    'Grade 7', 'Coding Fundamentals',
    'face_scan', 'face_scan', 'ok', 'ok',
    '2026-04-15 13:01:00+02', '2026-04-15 13:53:00+02',
    '2026-04-15', 'lesson_end_face_scan'
  )
ON CONFLICT DO NOTHING;

-- ---- BONGANI ZULU sessions (Umlazi, mixed, 1 mismatch) ----
INSERT INTO lesson_sessions (id, timetable_entry_id, facilitator_id, school_id, lab_id, grade, lesson_title, start_auth_method, end_auth_method, start_location_status, end_location_status, start_location_mismatch_meters, login_at, logout_at, lesson_date, status) VALUES
  (
    '11000000-0000-0000-0000-000000000027',
    'f1000000-0000-0000-0000-000000000027',
    'e1000000-0000-0000-0000-000000000008',
    'c1000000-0000-0000-0000-000000000003',
    'd1000000-0000-0000-0000-000000000014',
    'Grade 8', 'Digital Literacy',
    'face_scan', 'face_scan', 'ok', 'ok', NULL,
    '2026-03-28 14:00:00+02', '2026-03-28 14:54:00+02',
    '2026-03-28', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000028',
    'f1000000-0000-0000-0000-000000000028',
    'e1000000-0000-0000-0000-000000000008',
    'c1000000-0000-0000-0000-000000000003',
    'd1000000-0000-0000-0000-000000000014',
    'Grade 8', 'Digital Literacy',
    'password', 'face_scan', 'mismatch', 'ok', 250,
    '2026-04-04 14:05:00+02', '2026-04-04 14:53:00+02',
    '2026-04-04', 'lesson_end_face_scan'
  ),
  (
    '11000000-0000-0000-0000-000000000029',
    'f1000000-0000-0000-0000-000000000029',
    'e1000000-0000-0000-0000-000000000008',
    'c1000000-0000-0000-0000-000000000003',
    'd1000000-0000-0000-0000-000000000014',
    'Grade 8', 'Digital Literacy',
    'face_scan', 'system', 'ok', NULL, NULL,
    '2026-04-11 14:01:00+02', '2026-04-11 14:56:00+02',
    '2026-04-11', 'lesson_end_system'
  ),
  (
    '11000000-0000-0000-0000-000000000030',
    'f1000000-0000-0000-0000-000000000030',
    'e1000000-0000-0000-0000-000000000008',
    'c1000000-0000-0000-0000-000000000003',
    'd1000000-0000-0000-0000-000000000014',
    'Grade 8', 'Digital Literacy',
    'face_scan', 'face_scan', 'ok', 'ok', NULL,
    '2026-04-22 14:02:00+02', '2026-04-22 14:55:00+02',
    '2026-04-22', 'lesson_end_face_scan'
  )
ON CONFLICT DO NOTHING;

-- ---- KABELO SITHOLE sessions (Langa, not started — future placeholder) ----
INSERT INTO lesson_sessions (id, facilitator_id, school_id, lab_id, grade, lesson_title, start_auth_method, end_auth_method, start_location_status, login_at, logout_at, lesson_date, status) VALUES
  (
    '11000000-0000-0000-0000-000000000031',
    'e1000000-0000-0000-0000-000000000006',
    'c1000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000008',
    'Grade 11', 'Presentation Skills',
    'face_scan', 'face_scan', 'ok',
    '2026-04-21 09:00:00+02', '2026-04-21 09:54:00+02',
    '2026-04-21', 'lesson_end_face_scan'
  )
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- ALERTS — generated from mismatch and skipped sessions
-- -----------------------------------------------------------------
INSERT INTO alerts (id, facilitator_id, school_id, alert_type, session_id, description, is_read) VALUES
  (
    '22000000-0000-0000-0000-000000000001',
    'e1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000001',
    'wrong_location_start',
    '11000000-0000-0000-0000-000000000011',
    'Nomsa Khumalo started lesson 500m from school location',
    false
  ),
  (
    '22000000-0000-0000-0000-000000000002',
    'e1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000001',
    'wrong_location_start',
    '11000000-0000-0000-0000-000000000012',
    'Nomsa Khumalo started lesson 2000m from school location',
    false
  ),
  (
    '22000000-0000-0000-0000-000000000003',
    'e1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000001',
    'wrong_location_start',
    '11000000-0000-0000-0000-000000000007',
    'Sipho Nkosi started lesson 250m from school location',
    true
  ),
  (
    '22000000-0000-0000-0000-000000000004',
    'e1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'lesson_skipped',
    '11000000-0000-0000-0000-000000000005',
    'Thandi Dlamini did not start scheduled lesson on 2026-04-22',
    false
  ),
  (
    '22000000-0000-0000-0000-000000000005',
    'e1000000-0000-0000-0000-000000000004',
    'c1000000-0000-0000-0000-000000000002',
    'lesson_skipped',
    '11000000-0000-0000-0000-000000000018',
    'Ayanda Botha did not start scheduled lesson on 2026-04-14',
    false
  ),
  (
    '22000000-0000-0000-0000-000000000006',
    'e1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000001',
    'late_start',
    '11000000-0000-0000-0000-000000000014',
    'Nomsa Khumalo started lesson 9 minutes late',
    false
  )
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- SCHOOL VISITS
-- -----------------------------------------------------------------
INSERT INTO school_visits (id, school_id, visit_date, visit_time, status, start_auth_method, end_auth_method, location_status, general_observation, started_at, completed_at, next_visit_scheduled) VALUES
  (
    '33000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    '2026-04-10',
    '09:00',
    'completed',
    'face_scan',
    'face_scan',
    'ok',
    'Labs are well maintained. Facilitators are engaged and learners are active. Attendance was good across all sessions observed.',
    '2026-04-10 09:05:00+02',
    '2026-04-10 12:30:00+02',
    true
  ),
  (
    '33000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000002',
    '2026-04-17',
    '10:00',
    'completed',
    'face_scan',
    'password',
    'ok',
    'Fixed Lab 2 has 3 broken computers that need replacement. Mobile labs were not deployed during visit. Principal meeting was productive.',
    '2026-04-17 10:08:00+02',
    '2026-04-17 13:00:00+02',
    true
  ),
  (
    '33000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000003',
    '2026-04-24',
    '08:30',
    'upcoming',
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    false
  )
ON CONFLICT DO NOTHING;

-- Visit facilitators for visit 1 (Soweto)
INSERT INTO visit_facilitators (id, visit_id, facilitator_id, status, working_devices, broken_devices, working_headphones, broken_headphones, notes) VALUES
  (
    '44000000-0000-0000-0000-000000000001',
    '33000000-0000-0000-0000-000000000001',
    'e1000000-0000-0000-0000-000000000001',
    'checked',
    28, 2, 28, 2,
    'Thandi is well prepared. Lesson plan visible. Learners engaged.'
  ),
  (
    '44000000-0000-0000-0000-000000000002',
    '33000000-0000-0000-0000-000000000001',
    'e1000000-0000-0000-0000-000000000002',
    'checked',
    30, 0, 29, 1,
    'Sipho was late by 5 minutes. Otherwise lesson ran smoothly.'
  ),
  (
    '44000000-0000-0000-0000-000000000003',
    '33000000-0000-0000-0000-000000000001',
    'e1000000-0000-0000-0000-000000000003',
    'not_scheduled',
    NULL, NULL, NULL, NULL,
    'Nomsa had no lesson scheduled during visit window.'
  )
ON CONFLICT DO NOTHING;

-- Visit facilitators for visit 2 (Langa)
INSERT INTO visit_facilitators (id, visit_id, facilitator_id, status, working_devices, broken_devices, working_headphones, broken_headphones, notes) VALUES
  (
    '44000000-0000-0000-0000-000000000004',
    '33000000-0000-0000-0000-000000000002',
    'e1000000-0000-0000-0000-000000000005',
    'checked',
    27, 3, 30, 0,
    'Lerato had a well-structured lesson. Learners were on task.'
  ),
  (
    '44000000-0000-0000-0000-000000000005',
    '33000000-0000-0000-0000-000000000002',
    'e1000000-0000-0000-0000-000000000006',
    'checked',
    30, 0, 30, 0,
    'Kabelo showed excellent classroom management skills.'
  )
ON CONFLICT DO NOTHING;

-- Visit meetings for visit 1 (Soweto)
INSERT INTO visit_meetings (id, visit_id, person_type, person_name, person_contact, summary) VALUES
  (
    '55000000-0000-0000-0000-000000000001',
    '33000000-0000-0000-0000-000000000001',
    'principal',
    'Mr. Joseph Mahlangu',
    '0711122233',
    'Principal expressed satisfaction with the program. Requested additional mobile labs for Grade 7 classes.'
  ),
  (
    '55000000-0000-0000-0000-000000000002',
    '33000000-0000-0000-0000-000000000002',
    'vice_principal',
    'Ms. Palesa Dube',
    '0722233344',
    'Vice principal raised concerns about Fixed Lab 2 broken equipment. IT support ticket to be raised.'
  )
ON CONFLICT DO NOTHING;

-- Visit incidents for visit 2 (Langa)
INSERT INTO visit_incidents (id, visit_id, description) VALUES
  (
    '66000000-0000-0000-0000-000000000001',
    '33000000-0000-0000-0000-000000000002',
    '3 desktop computers in Fixed Lab 2 have broken screens. Maintenance request submitted during visit.'
  )
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------------------
-- ABSENCE REQUESTS
-- -----------------------------------------------------------------
INSERT INTO absence_requests (id, facilitator_id, school_id, leave_type, date_from, date_to, comment, status) VALUES
  (
    '77000000-0000-0000-0000-000000000001',
    'e1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'sick_leave',
    '2026-04-01',
    '2026-04-02',
    'Flu symptoms and high fever. Doctor visit on 01 April.',
    'approved'
  ),
  (
    '77000000-0000-0000-0000-000000000002',
    'e1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000001',
    'family_responsibility',
    '2026-04-08',
    '2026-04-08',
    'Child hospital appointment that could not be rescheduled.',
    'approved'
  ),
  (
    '77000000-0000-0000-0000-000000000003',
    'e1000000-0000-0000-0000-000000000005',
    'c1000000-0000-0000-0000-000000000002',
    'vacation',
    '2026-04-28',
    '2026-05-02',
    'Pre-approved annual leave for family travel.',
    'pending'
  ),
  (
    '77000000-0000-0000-0000-000000000004',
    'e1000000-0000-0000-0000-000000000007',
    'c1000000-0000-0000-0000-000000000003',
    'sick_leave',
    '2026-04-18',
    '2026-04-18',
    'Stomach illness. Unable to attend.',
    'rejected'
  ),
  (
    '77000000-0000-0000-0000-000000000005',
    'e1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000001',
    'pto',
    '2026-04-25',
    '2026-04-25',
    'Personal day to handle administrative matters.',
    'pending'
  )
ON CONFLICT DO NOTHING;
