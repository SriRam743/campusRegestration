# Data Modeling, Classification, And Normalization

## Storage Classification

### PostgreSQL

PostgreSQL stores structured registration data:

- users
- student profiles
- registration applications

This data is relational, validated, and constraint-heavy. PostgreSQL is appropriate because the workflow needs unique emails, foreign keys, transactional updates, and normalized application records.

### MongoDB

MongoDB stores flexible task documents through the Node.js service:

- title
- description
- completed flag
- creation and update timestamps

This data is document-oriented and can evolve without schema migrations.

## PostgreSQL Normalization

### Initial Unnormalized Shape

An early single-table design would mix authentication, profile, and application fields:

```text
student_registration_raw
  student_name
  email
  password
  role
  phone
  date_of_birth
  address
  course
  department
  status
  reviewed_at
```

### Problems

- Authentication data is mixed with profile data.
- Application review metadata is tied to user identity.
- Repeated applications would duplicate student details.
- Updates to one concept could accidentally change another concept.

### Final Relational Tables

#### `users`

- `id`
- `full_name`
- `email`
- `password_hash`
- `role`
- `created_at`

#### `student_profiles`

- `id`
- `user_id`
- `phone`
- `date_of_birth`
- `gender`
- `address_line`
- `city`
- `state`
- `postal_code`
- `guardian_name`
- `created_at`

#### `registration_applications`

- `id`
- `user_id`
- `course_name`
- `department_name`
- `semester`
- `enrollment_year`
- `previous_qualification`
- `statement_of_purpose`
- `status`
- `submitted_at`
- `reviewed_at`

## Normalization Benefits

- User authentication fields live only in `users`.
- Student contact details live only in `student_profiles`.
- Each registration submission lives independently in `registration_applications`.
- Foreign keys preserve ownership.
- Application status updates do not mutate profile or login data.

## MongoDB Task Model

```text
Task
  title: string
  description: string
  completed: boolean
  createdAt: timestamp
  updatedAt: timestamp
```

MongoDB is used where flexible document records are more suitable than normalized relational tables.
