# Black Box Testing Defect Report — Student Portal

This report documents the **4 defects** identified from the failed black-box test cases in [TEST_CASES_AND_RESULTS.md](./TEST_CASES_AND_RESULTS.md) (see also [Defect_Report_Black_Box_Testing.pdf](./Defect_Report_Black_Box_Testing.pdf)).

---

## Summary Table

| Defect ID | Failed TC | Technique | Summary | Severity | Priority | Status |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `DEF-01` | `TC-EP-02` | Equivalence Partitioning | `/add` accepts and saves whitespace-only `Name` (`" "`) | Medium | Medium | Open |
| `DEF-02` | `TC-BVA-02-A` | Boundary Value Analysis | `/add` accepts below-minimum `Age = 15` (under 16) | Medium | Medium | Open |
| `DEF-03` | `TC-BVA-02-B` | Boundary Value Analysis | `/add` accepts above-maximum `Age = 101` (over 100) | Medium | Medium | Open |
| `DEF-04` | `TC-EG-01` | Error Guessing | Duplicate username on `/register` crashes with `500 Internal Server Error` | High | High | Open |

---

## Detailed Defect Descriptions

### DEF-01 — Whitespace-Only Name Accepted on Add Student Form
- **Related Test Case:** `TC-EP-02`
- **Page / Route:** `/add` (`add_student()` in `app.py`)
- **Severity / Priority:** Medium / Medium
- **Steps to Reproduce:**
  1. Log in as Admin and open `/add`.
  2. Enter `Name = " "` (space), `Age = 20`, `Major = "Math"`.
  3. Click **Add Student**.
- **Expected Result:** Whitespace-only names should be rejected with a validation message and not stored.
- **Actual Result:** The form submits cleanly and stores a row with a blank Name column on `/`.
- **Root Cause & Recommended Fix:** `add_student()` reads `request.form["name"]` without calling `.strip()` or checking for empty strings. Validate `name.strip() != ""` on the server before inserting.

---

### DEF-02 — Below-Minimum Age (`15`) Accepted on Add Student Form
- **Related Test Case:** `TC-BVA-02-A`
- **Page / Route:** `/add` (`add_student()` in `app.py`)
- **Severity / Priority:** Medium / Medium
- **Steps to Reproduce:**
  1. Log in as Admin and open `/add`.
  2. Enter `Name = "Young"`, `Age = 15`, `Major = "Art"`.
  3. Click **Add Student**.
- **Expected Result:** Ages below `16` should be rejected by form/server validation.
- **Actual Result:** `Age = 15` is accepted, stored in SQLite, and displayed on `/`.
- **Root Cause & Recommended Fix:** Neither `templates/add_student.html` nor `add_student()` enforces a minimum age bound. Add `min="16" max="100"` in HTML and validate `16 <= int(age) <= 100` in Flask.

---

### DEF-03 — Above-Maximum Age (`101`) Accepted on Add Student Form
- **Related Test Case:** `TC-BVA-02-B`
- **Page / Route:** `/add` (`add_student()` in `app.py`)
- **Severity / Priority:** Medium / Medium
- **Steps to Reproduce:**
  1. Log in as Admin and open `/add`.
  2. Enter `Name = "Over"`, `Age = 101`, `Major = "Art"`.
  3. Click **Add Student**.
- **Expected Result:** Ages above `100` should be rejected by form/server validation.
- **Actual Result:** `Age = 101` is accepted, stored in SQLite, and displayed on `/`.
- **Root Cause & Recommended Fix:** Same root cause as `DEF-02`. Enforce `16 <= int(age) <= 100` on both client and server.

---

### DEF-04 — Unhandled `500` Crash on Duplicate Username Registration
- **Related Test Case:** `TC-EG-01`
- **Page / Route:** `/register` (`register()` in `app.py`)
- **Severity / Priority:** High / High
- **Steps to Reproduce:**
  1. Ensure username `"alice"` already exists in `students.db`.
  2. Open `/register`.
  3. Enter `Username = "alice"`, `Password = "Test1234"`, and click **Register**.
- **Expected Result:** A user-friendly error message such as `"Username already exists"` should be displayed.
- **Actual Result:** The application crashes with `HTTP 500 Internal Server Error` (`sqlite3.IntegrityError: UNIQUE constraint failed: users.username`).
- **Root Cause & Recommended Fix:** `register()` calls `db.insert_user(username, password)` without checking `db.fetch_user(username)` first or catching `sqlite3.IntegrityError`. Check for existing users before inserting and return a friendly validation message.
