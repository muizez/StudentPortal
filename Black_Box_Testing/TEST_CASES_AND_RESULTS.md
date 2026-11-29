# Black Box Test Cases & Execution Results

This file summarizes all black-box test scenarios and execution results recorded in [Black Box Testing Documentation.pdf](./Black%20Box%20Testing%20Documentation.pdf).

---

## 1. Equivalence Partitioning (`TS-01`)

| TC ID | Input Values | Expected Result | Actual Result | Verdict |
| :--- | :--- | :--- | :--- | :---: |
| `TC-EP-01` | `Name = "Sara Khan"`, `Age = 20`, `Major = "Computer Science"` | Form submits cleanly, redirects to `/`, and `"Sara Khan \| 20 \| Computer Science"` appears in the table. | Saved and displayed on dashboard | **PASS** |
| `TC-EP-02` | `Name = " "` (space), `Age = 20`, `Major = "Math"` | Blank/whitespace-only name should be rejected with a validation message and not stored. | Blank name column saved | **FAIL** |

---

## 2. Boundary Value Analysis (`TS-02`)

Valid assumed enrollment age range: **16 to 100**.

| TC ID | Input Values | Expected Output | Actual Output | Verdict |
| :--- | :--- | :--- | :--- | :---: |
| `TC-BVA-01-A` | `Name = "Luka"`, `Age = 16`, `Major = "Physics"` | Record is accepted and displayed accurately in the student table. | Accepted and displayed | **PASS** |
| `TC-BVA-01-B` | `Name = "Senior"`, `Age = 100`, `Major = "History"` | Record is accepted and displayed accurately in the student table. | Accepted and displayed | **PASS** |
| `TC-BVA-02-A` | `Name = "Young"`, `Age = 15` | Form should reject ages below 16 or above 100. | Accepted and displayed | **FAIL** |
| `TC-BVA-02-B` | `Name = "Over"`, `Age = 101` | Form should reject ages below 16 or above 100. | Accepted and displayed | **FAIL** |

---

## 3. Decision Table Testing (`TS-03`)

| TC ID | Input Values / Action | Expected Result | Actual Result | Verdict |
| :--- | :--- | :--- | :--- | :---: |
| `TC-DT-01` | Logged in as Admin; click **Delete** next to `"Marko"` on `/`. | Dashboard shows both `"Alice"` and `"Marko"` with Edit/Delete buttons; clicking Delete removes `"Marko"` and refreshes `/`. | Delete removes `"Marko"` and refreshes `/` | **PASS** |
| `TC-DT-02` | Logged in as Student `"Alice"`; view `/` and navigate directly to `/delete/1`. | 1) Dashboard displays only `"Alice"` with no Delete button. 2) Direct `/delete/1` returns `"Access denied"` (HTTP 403). | 1) No Delete button is present. 2) `"Access Denied"` is displayed when accessed directly. | **PASS** |

---

## 4. State Transition Testing (`TS-04`)

| TC ID | Steps / Input Values | Expected Output | Actual Output | Verdict |
| :--- | :--- | :--- | :--- | :---: |
| `TC-ST-01` | 1) Register `"nina_sqe"` / `"Pass123!"` on `/register`. 2) Log in on `/login`. 3) Click **Logout**. 4) Try opening `/` directly. | Opening `/` after logout redirects back to `/login`. | Redirected back to `/login` | **PASS** |
| `TC-ST-02` | 1) Click **Delete My Account** on the navbar as `"temp_user"`. 2) Go to `/login` and enter `"temp_user"` credentials. | Subsequent login attempt displays `"Invalid credentials"`. | `"Invalid credentials"` is displayed and the user stays on the login page | **PASS** |

---

## 5. Scenario-Based Testing (`TS-05`)

| TC ID | Steps / Input Values | Expected Output | Actual Output | Verdict |
| :--- | :--- | :--- | :--- | :---: |
| `TC-SB-01` | Admin logs in, adds `"Bilal"` (`21`, `"Data Science"`), verifies on `/`, edits Major to `"AI"`, deletes `"Bilal"`, and logs out. | `"Bilal"` appears after adding, updates to `"AI"` after editing, disappears after deleting, and session ends on logout. | `"Bilal"` appears after adding, updates to `"AI"`, disappears after deleting, and session ends cleanly on logout | **PASS** |
| `TC-SB-02` | Student `"Marko"` registers/logs in, views `/`, edits own Age from `18` to `19`, and saves. | `"Marko"` sees only his own row (not `"Petar"`), updated `Age = 19` persists on `/`, and Delete is never shown. | `"Marko"` sees only his own row, updated `Age = 19` persists on `/`, Delete is never shown | **PASS** |

---

## 6. Error Guessing (`TS-06`)

| TC ID | Input Values | Expected Output | Actual Output | Verdict |
| :--- | :--- | :--- | :--- | :---: |
| `TC-EG-01` | Open `/register`, enter `Username = "alice"` (already exists), `Password = "Test1234"`, click **Register**. | Friendly message such as `"Username already exists"`. | `500 Internal Server Error / UNIQUE constraint failed` | **FAIL** |
| `TC-EG-02` | On `/add`, enter `Name = " O'Connor <test> "`, `Age = 22`, `Major = "IT & Systems"`, click **Add Student**. | Form saves or sanitizes input safely without crashing. | Form entry saved | **PASS** |
