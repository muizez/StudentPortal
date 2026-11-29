# Student Portal 🏫

## Overview
A simple web application demonstrating CRUD operations using **Flask** and **SQLite**.  
This project connects backend (Flask), database (SQLite), and frontend (HTML + CSS), and is extended with **REST API endpoints** for JSON access, **JWT authentication**, **Postman API Testing**, and **Black Box Testing** documentation.

---

## Features
- Add new students via form (`add_student.html`)
- Edit existing students (`edit_student.html`)
- Delete students directly from the list
- View all students in a table (`index.html`)
- REST API for programmatic access (CRUD)
- JWT authentication for API routes
- UML diagram showing project structure
- Postman API Testing collection & documentation (`API testing/`)
- Black Box Testing documentation, results & defect report (`Black_Box_Testing/`)

---

## UML Diagram
The following diagram illustrates the structure of the Student Portal:

![Class Diagram](images/class_diagram.png)

---

## Visual Representation

### Add Student Form
![Add Student](images/add_student.png)

### Edit Student Form
![Edit Student](images/edit_student.png)

### Student List
![Student List](images/index.png)

---

## Technologies Used
- Python 3
- Flask & Flask-Login
- SQLite database
- HTML + CSS frontend
- PyJWT for API authentication
- Gunicorn for deployment
- Postman for API testing

---

## Run the App Locally
You can launch the application using the included startup script (which installs dependencies, seeds the default admin user `admin` / `admin123`, and starts Flask):

```bash
bash start.sh
```

Or run manually:

```bash
pip install -r requirements.txt
python3 app.py
```

Open in browser: `http://127.0.0.1:5000`

---

## REST API Endpoints
All REST routes are implemented in `app.py` and return JSON responses (protected by JWT Bearer authentication via `POST /api/login`).

| Method | Endpoint | Description | Example Response |
| :--- | :--- | :--- | :--- |
| 🔑 `POST` | `/api/login` | Authenticate & get JWT token | `{"token":"<jwt_token>"}` |
| ✅ `GET` | `/students` | Get all students (paginated) | `[{"id":1,"name":"Marko","age":18,"major":"Computer Science"}]` |
| ✅ `GET` | `/student/<id>` | Get student by ID | `{"id":1,"name":"Marko","age":18,"major":"Computer Science"}` |
| ➕ `POST` | `/student` | Add new student (JSON body) | `{"message":"Student added successfully"}` |
| ✏️ `PUT` | `/student/<id>` | Update student by ID | `{"message":"Student updated successfully"}` |
| ❌ `DELETE` | `/student/<id>` | Delete student by ID | `{"message":"Student deleted successfully"}` |

---

## API Testing (Postman)
API testing deliverables are located in the [`API testing/`](./API%20testing/) folder:

- **Postman Collection:** [Test_Collection_StudentPortal.json](./API%20testing/Test_Collection_StudentPortal.json)
- **Documentation & Execution Results:** [Testing_Documentation.pdf](./API%20testing/Testing_Documentation.pdf)

The Postman collection covers:
- `POST /api/login` — JWT authentication and automatic token chaining
- `POST /student` — Create a new student record (`201 Created`)
- `GET /students` & `GET /student/<id>` — Retrieve paginated list and single student details (`200 OK`)
- `PUT /student/<id>` — Update an existing student record (`200 OK`)
- `DELETE /student/<id>` — Delete a student record (`200 OK`)
- **Negative Test Case** — Calling `GET /students` without an `Authorization` header (`401 Unauthorized`)

---

## Black Box Testing
Black-box testing deliverables are located in the [`Black_Box_Testing/`](./Black_Box_Testing/) folder:

- **Test Design & Execution Document:** [Black Box Testing Documentation.pdf](./Black_Box_Testing/Black%20Box%20Testing%20Documentation.pdf)
- **Defect Report (PDF):** [Defect_Report_Black_Box_Testing.pdf](./Black_Box_Testing/Defect_Report_Black_Box_Testing.pdf)
- **Test Cases & Results (Markdown):** [TEST_CASES_AND_RESULTS.md](./Black_Box_Testing/TEST_CASES_AND_RESULTS.md)
- **Defect Report (Markdown):** [DEFECT_REPORT.md](./Black_Box_Testing/DEFECT_REPORT.md)

### Summary of Black Box Testing
- **Techniques Applied:** Equivalence Partitioning, Boundary Value Analysis, Decision Table Testing, State Transition Testing, Scenario-Based Testing, and Error Guessing
- **Total Checks Executed:** 14 (**10 Passed**, **4 Failed**)
- **Defects Logged:**
  - `DEF-01` (`TC-EP-02`): `/add` accepts and saves a whitespace-only `Name` (`" "`)
  - `DEF-02` (`TC-BVA-02-A`): `/add` accepts below-minimum `Age = 15` (under `16`)
  - `DEF-03` (`TC-BVA-02-B`): `/add` accepts above-maximum `Age = 101` (over `100`)
  - `DEF-04` (`TC-EG-01`): Registering a duplicate username on `/register` crashes with `500 Internal Server Error` (`UNIQUE constraint failed`)

---

## Deployment (Render.com)
1. Create an account on Render and connect your GitHub repository.
2. Ensure `Procfile` and `requirements.txt` are in the project root:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`

---

## Project Structure
```text
StudentPortal/
├── API testing/
│   ├── Test_Collection_StudentPortal.json
│   └── Testing_Documentation.pdf
├── Black_Box_Testing/
│   ├── Black Box Testing Documentation.pdf
│   ├── Defect_Report_Black_Box_Testing.pdf
│   ├── DEFECT_REPORT.md
│   └── TEST_CASES_AND_RESULTS.md
├── images/
│   ├── add_student.png
│   ├── edit_student.png
│   ├── index.png
│   └── class_diagram.png
├── static/
│   └── style.css
├── templates/
│   ├── add_student.html
│   ├── edit_student.html
│   ├── index.html
│   ├── login.html
│   └── register.html
├── app.py
├── database.py
├── students.db
├── start.sh
├── Procfile
├── requirements.txt
├── .gitignore
└── README.md
```
