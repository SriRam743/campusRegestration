INSERT INTO users (full_name, email, password_hash, role)
VALUES
('System Admin', 'admin@college.edu', '{noop}Admin@123', 'ADMIN'),
('Demo Student', 'student@college.edu', '{noop}Student@123', 'STUDENT')
ON CONFLICT (email) DO UPDATE SET
full_name = EXCLUDED.full_name,
password_hash = EXCLUDED.password_hash,
role = EXCLUDED.role;
