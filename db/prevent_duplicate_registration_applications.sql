BEGIN;

-- 1. Identify duplicates by the business key.
SELECT
    user_id,
    course_name,
    department_name,
    enrollment_year,
    COUNT(*) AS duplicate_count,
    ARRAY_AGG(id ORDER BY submitted_at DESC, id DESC) AS application_ids
FROM registration_applications
GROUP BY user_id, course_name, department_name, enrollment_year
HAVING COUNT(*) > 1;

-- 2. Remove duplicates while keeping the most recent row.
WITH ranked_applications AS (
    SELECT
        id,
        ROW_NUMBER() OVER (
            PARTITION BY user_id, course_name, department_name, enrollment_year
            ORDER BY submitted_at DESC, id DESC
        ) AS row_number
    FROM registration_applications
)
DELETE FROM registration_applications application
USING ranked_applications ranked
WHERE application.id = ranked.id
  AND ranked.row_number > 1;

-- 3. Add the source-of-truth uniqueness guarantee.
ALTER TABLE registration_applications
ADD CONSTRAINT uk_registration_application_business_key
UNIQUE (user_id, course_name, department_name, enrollment_year);

-- 4. Keep lookups efficient for service-layer duplicate checks.
CREATE INDEX IF NOT EXISTS idx_applications_business_lookup
ON registration_applications(user_id, course_name, department_name, enrollment_year);

COMMIT;
