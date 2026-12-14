# Tugas Tracker API

This Express API stores courses, assignments, grade components, and attendance records in PostgreSQL. The [Tugas Tracker frontend](https://github.com/Frsxk/tugas-tracker-ristek) uses those records to show deadlines, calculate course grades, and track absences.

## Run locally

You need Node.js 18 or later, npm, and a PostgreSQL database. From this repo, install the dependencies and copy the environment template.

```sh
npm ci
cp .env.example .env
```

Edit the following values in `.env` before starting the API.

| Variable | Local setting |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string for your development database, such as `postgresql://USER:PASSWORD@localhost:5432/tugas_tracker?schema=public`. Replace the placeholders with your database credentials. |
| `JWT_SECRET` | A private random string for signing and verifying login tokens. |
| `PORT` | `5000` by default. |
| `FRONTEND_URL` | `http://localhost:3000` for the local Next.js app, which is also the default. CORS expects the browser origin, including its port. |
| `TRUST_PROXY` | The number of proxies between the browser and the API. Use `0` locally and `3` on Render, the default. The login rate limit relies on it to see each client's address. |

Generate the Prisma client, apply the committed migrations to your development database, and start the server.

```sh
npm run build
npm start
```

The API listens at `http://localhost:5000/api`. You can check that the server requires a login by requesting the course list.

```sh
curl -i http://localhost:5000/api/matakuliah
```

Expect HTTP 401 with `{"error":"Please authenticate"}`. Set the frontend's `NEXT_PUBLIC_API_URL` to the same base URL, including `/api`.

Run the tests with `npm test`. They check input validation, error responses, security headers, and the login rate limit, and they don't need a database.

## Authentication

All paths below are relative to `/api`. Send JSON request bodies with `Content-Type: application/json`.

| Method and path | Request | Response |
| --- | --- | --- |
| `POST /auth/register` | `name`, `username`, `email`, `password` | 201 with `token` and `user`, or 409 if the email or username is taken |
| `POST /auth/login` | `password` plus either `email` or `username` | 200 with `token` and `user`, or 401 for wrong credentials |
| `POST /auth/logout` | No body | 200 with a confirmation message. The client clears its stored token. |

Registration needs a name of 2–100 characters, a username of 3–30 letters, numbers, dots, dashes, or underscores, a valid email address, and a password of at least 6 characters. bcrypt only reads the first 72 bytes of a password, so longer ones are rejected.

Tokens expire 24 hours after login. Because the server keeps no session list, logging out only removes the token from the browser; a copied token keeps working until it expires.

After 10 failed logins from one address within 15 minutes, further attempts get HTTP 429 until the window passes. Successful logins don't count. Registration allows 10 accounts per address per hour.

Use the token from registration or login for the course, assignment, grade, and attendance routes. For example, set `TOKEN` to that value in your shell, then create a course.

```sh
curl http://localhost:5000/api/matakuliah \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"nama":"Pemrograman Web","sks":3}'
```

The response includes the course `id`. Use it as `mataKuliahId` when adding assignments, grade components, or attendance.

## Courses and assignments

| Action | Courses | Assignments |
| --- | --- | --- |
| List | `GET /matakuliah` | `GET /tugas` |
| Get one | `GET /matakuliah/:id` | `GET /tugas/:id` |
| Create | `POST /matakuliah` | `POST /tugas` |
| Update fields | `PUT /matakuliah/:id` | `PUT /tugas/:id` |
| Delete | `DELETE /matakuliah/:id` | `DELETE /tugas/:id` |

**Courses.** Supply `nama` (3–100 characters) and an integer credit load (`sks`, 1–6). `deskripsi` takes up to 500 characters. Optional fields include `deskripsi`, `totalPertemuan` (1–32 meetings, default 14), and `minKehadiran` (0–100 percent, default 80). Both attendance settings take integers. The list returns the assignment count in `_count.tugas`. A single-course response also includes the assignments in `tugas`. Deleting a course deletes its assignments, grade components, and attendance records.

**Assignments.** Supply `nama` (3–200 characters), the `mataKuliahId` of one of your courses, and an ISO 8601 `deadline` with a time zone. You can include a `deskripsi` of up to 1,000 characters. `status` is `PENDING`, `IN_PROGRESS`, or `COMPLETED`, and defaults to `PENDING`. Assignment reads include the course's `id`, `nama`, and `sks` under `mataKuliah`.

Course and assignment creates return the new record (201). Updates accept partial fields and return a confirmation message (200). Deletes return an empty response (204).

Invalid input gets HTTP 400 with an `error` message that names the field. Unexpected server errors return 500 with `{"error":"Something went wrong"}`; the details go to the server log only.

## Grade components

A component is one weighted part of a course grade, such as a midterm (UTS). For example, to record a midterm worth 30% of the course grade, send this body to `POST /komponen-nilai` with your course ID.

```json
{"mataKuliahId":"<course-id>","nama":"UTS","bobot":30,"nilai":null}
```

| Method and path | Behavior |
| --- | --- |
| `GET /komponen-nilai` | List components in creation order. Add `?mataKuliahId=<course-id>` to filter by course. |
| `POST /komponen-nilai` | Create a component and return it (201). |
| `PUT /komponen-nilai/:id` | Change any of `nama`, `bobot`, or `nilai` and return the updated component (200). |
| `DELETE /komponen-nilai/:id` | Delete the component (204). |

The name must contain 1–60 characters after trimming. The weight (`bobot`) must be greater than 0 and at most 100. A score (`nilai`) can be any number from 0 to 100. Omit the score on creation to leave it ungraded, or send `{"nilai":null}` on update to clear a previous score. A score of 0 counts as graded.

## Attendance

Use `PUT /kehadiran` to mark a meeting. For example, this body marks the first meeting as present. Sending it again with a different status replaces that meeting's mark.

```json
{"mataKuliahId":"<course-id>","pertemuanKe":1,"status":"HADIR"}
```

| Method and path | Behavior |
| --- | --- |
| `GET /kehadiran` | List marks by course and meeting number. Add `?mataKuliahId=<course-id>` to filter by course. |
| `PUT /kehadiran` | Create or update one mark and return the saved record (200). |
| `DELETE /kehadiran/:id` | Clear a mark using the attendance record's own `id` (204). |

Meeting numbers (`pertemuanKe`) are integers from 1 through the course's `totalPertemuan`. Use `HADIR` for present, `IZIN` for excused leave, `SAKIT` for illness, or `ALPA` for an unexcused absence.

## Deployment

Set `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_URL` for the deployment. `TRUST_PROXY` defaults to `3`, the number of proxies in front of the app on Render: Cloudflare, Render's load balancer, and a proxy inside the instance. On another host, set it to that host's proxy count: too low and visitors share one login limit, too high and a client can choose its own address with a forged `X-Forwarded-For` header. The build command, `npm run build`, runs `prisma generate` and then `prisma migrate deploy` against that database. Use `node app.js` to start the server in production. The local `npm start` script uses nodemon, a development dependency.

When a frontend release needs new tables or endpoints, deploy the API and its migrations first. The [Prisma schema](prisma/schema.prisma) defines the stored fields and relations, and the [migration history](prisma/migrations) contains the SQL applied at deploy time.
