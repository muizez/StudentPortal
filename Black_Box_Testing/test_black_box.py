import os
import sys

import pytest

# Allow importing app.py and database.py from the repository root
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import app as app_module
from database import Database


@pytest.fixture
def test_db(tmp_path, monkeypatch):
    """Create an isolated temporary SQLite database for each test."""
    db_path = tmp_path / "test_students.db"
    db = Database(str(db_path))
    db.insert_user("admin", "admin123", role="admin")
    monkeypatch.setattr(app_module, "db", db)
    yield db
    db.conn.close()


@pytest.fixture
def client(test_db):
    """Provide a Flask test client backed by the isolated test database."""
    app_module.app.config["TESTING"] = True
    with app_module.app.test_client() as test_client:
        yield test_client


def login_as(client, username, password):
    """Helper to log in via the web /login form."""
    return client.post(
        "/login",
        data={"username": username, "password": password},
        follow_redirects=True,
    )


def register_user(client, username, password):
    """Helper to register a user via /register."""
    return client.post(
        "/register",
        data={"username": username, "password": password},
        follow_redirects=True,
    )


# =====================================================================
# TS-01: Equivalence Partitioning (EP)
# =====================================================================

def test_tc_ep_01_valid_student_form_input(client):
    """TC-EP-01: Valid Name, Age, and Major should save and display on /."""
    login_as(client, "admin", "admin123")

    response = client.post(
        "/add",
        data={"name": "Sara Khan", "age": "20", "major": "Computer Science"},
        follow_redirects=True,
    )

    assert response.status_code == 200
    assert b"Sara Khan" in response.data
    assert b"20" in response.data
    assert b"Computer Science" in response.data


def test_tc_ep_02_whitespace_name_rejected(client, test_db):
    """TC-EP-02 (DEF-01): Whitespace-only Name should be rejected and not stored."""
    login_as(client, "admin", "admin123")

    client.post(
        "/add",
        data={"name": " ", "age": "20", "major": "Math"},
        follow_redirects=True,
    )

    stored_names = [row[1] for row in test_db.fetch_all()]
    assert " " not in stored_names


# =====================================================================
# TS-02: Boundary Value Analysis (BVA) — Assumed Valid Range: 16..100
# =====================================================================

def test_tc_bva_01_a_minimum_valid_age_16(client):
    """TC-BVA-01-A: Age = 16 (minimum boundary) should be accepted."""
    login_as(client, "admin", "admin123")

    response = client.post(
        "/add",
        data={"name": "Luka", "age": "16", "major": "Physics"},
        follow_redirects=True,
    )

    assert response.status_code == 200
    assert b"Luka" in response.data
    assert b"16" in response.data


def test_tc_bva_01_b_maximum_valid_age_100(client):
    """TC-BVA-01-B: Age = 100 (maximum boundary) should be accepted."""
    login_as(client, "admin", "admin123")

    response = client.post(
        "/add",
        data={"name": "Senior", "age": "100", "major": "History"},
        follow_redirects=True,
    )

    assert response.status_code == 200
    assert b"Senior" in response.data
    assert b"100" in response.data


def test_tc_bva_02_a_below_minimum_age_15_rejected(client, test_db):
    """TC-BVA-02-A (DEF-02): Age = 15 (below 16) should be rejected and not stored."""
    login_as(client, "admin", "admin123")

    client.post(
        "/add",
        data={"name": "Young", "age": "15", "major": "Art"},
        follow_redirects=True,
    )

    stored_names = [row[1] for row in test_db.fetch_all()]
    assert "Young" not in stored_names


def test_tc_bva_02_b_above_maximum_age_101_rejected(client, test_db):
    """TC-BVA-02-B (DEF-03): Age = 101 (above 100) should be rejected and not stored."""
    login_as(client, "admin", "admin123")

    client.post(
        "/add",
        data={"name": "Over", "age": "101", "major": "Art"},
        follow_redirects=True,
    )

    stored_names = [row[1] for row in test_db.fetch_all()]
    assert "Over" not in stored_names


# =====================================================================
# TS-03: Decision Table Testing (Role-Based View & Delete)
# =====================================================================

def test_tc_dt_01_admin_views_all_and_deletes_student(client, test_db):
    """TC-DT-01: Admin sees all students and can delete a record."""
    test_db.insert_student("Alice", 20, "CS")
    test_db.insert_student("Marko", 18, "Math")
    marko_id = [row[0] for row in test_db.fetch_all() if row[1] == "Marko"][0]

    login_as(client, "admin", "admin123")
    dashboard = client.get("/")
    assert b"Alice" in dashboard.data
    assert b"Marko" in dashboard.data
    assert b"Delete" in dashboard.data

    after_delete = client.get(f"/delete/{marko_id}", follow_redirects=True)
    assert after_delete.status_code == 200
    assert b"Marko" not in after_delete.data
    assert b"Alice" in after_delete.data


def test_tc_dt_02_student_sees_only_own_row_and_delete_blocked(client, test_db):
    """TC-DT-02: Student sees only own row, no Delete button, and /delete/<id> returns 403."""
    test_db.insert_student("Alice", 20, "CS")
    test_db.insert_student("Marko", 18, "Math")
    register_user(client, "Alice", "pass123")

    login_as(client, "Alice", "pass123")
    dashboard = client.get("/")
    assert dashboard.status_code == 200
    assert b"Alice" in dashboard.data
    assert b"Marko" not in dashboard.data
    assert b"/delete/" not in dashboard.data

    delete_resp = client.get("/delete/1")
    assert delete_resp.status_code == 403
    assert b"Access denied" in delete_resp.data
    assert test_db.fetch_by_id(1) is not None


# =====================================================================
# TS-04: State Transition Testing (Account & Session Lifecycle)
# =====================================================================

def test_tc_st_01_register_login_logout_and_guarded_reaccess(client):
    """TC-ST-01: Opening / after logout redirects back to /login."""
    reg_resp = register_user(client, "nina_sqe", "Pass123!")
    assert reg_resp.status_code == 200

    dash_resp = login_as(client, "nina_sqe", "Pass123!")
    assert dash_resp.status_code == 200

    logout_resp = client.get("/logout", follow_redirects=False)
    assert logout_resp.status_code == 302
    assert "/login" in logout_resp.headers["Location"]

    guarded_resp = client.get("/", follow_redirects=False)
    assert guarded_resp.status_code == 302
    assert "/login" in guarded_resp.headers["Location"]


def test_tc_st_02_delete_account_terminates_session_and_blocks_relogin(client):
    """TC-ST-02: Deleting account logs out and blocks subsequent login attempts."""
    register_user(client, "temp_user", "Pass123!")
    login_as(client, "temp_user", "Pass123!")

    del_resp = client.post("/delete_account", follow_redirects=False)
    assert del_resp.status_code == 302
    assert "/register" in del_resp.headers["Location"]

    relogin_resp = login_as(client, "temp_user", "Pass123!")
    assert b"Invalid credentials" in relogin_resp.data


# =====================================================================
# TS-05: Scenario-Based Testing (End-to-End Workflows)
# =====================================================================

def test_tc_sb_01_admin_full_student_lifecycle(client, test_db):
    """TC-SB-01: Admin Add -> View -> Edit -> Delete -> Logout."""
    login_as(client, "admin", "admin123")

    # Add
    add_resp = client.post(
        "/add",
        data={"name": "Bilal", "age": "21", "major": "Data Science"},
        follow_redirects=True,
    )
    assert b"Bilal" in add_resp.data
    bilal_id = [row[0] for row in test_db.fetch_all() if row[1] == "Bilal"][0]

    # Edit
    edit_resp = client.post(
        f"/edit/{bilal_id}",
        data={"name": "Bilal", "age": "21", "major": "AI"},
        follow_redirects=True,
    )
    assert b"Bilal" in edit_resp.data
    assert b"AI" in edit_resp.data

    # Delete
    del_resp = client.get(f"/delete/{bilal_id}", follow_redirects=True)
    assert b"Bilal" not in del_resp.data

    # Logout
    logout_resp = client.get("/logout", follow_redirects=False)
    assert logout_resp.status_code == 302
    assert "/login" in logout_resp.headers["Location"]


def test_tc_sb_02_student_self_service_view_and_edit(client, test_db):
    """TC-SB-02: Student Marko views only his row and edits his own Age to 19."""
    test_db.insert_student("Marko", 18, "CS")
    test_db.insert_student("Petar", 20, "Math")
    marko_id = [row[0] for row in test_db.fetch_all() if row[1] == "Marko"][0]

    register_user(client, "Marko", "marko123")
    dash_resp = login_as(client, "Marko", "marko123")
    assert b"Marko" in dash_resp.data
    assert b"Petar" not in dash_resp.data
    assert b"/delete/" not in dash_resp.data

    edit_resp = client.post(
        f"/edit/{marko_id}",
        data={"name": "Marko", "age": "19", "major": "CS"},
        follow_redirects=True,
    )
    assert edit_resp.status_code == 200
    assert b"19" in edit_resp.data


# =====================================================================
# TS-06: Error Guessing
# =====================================================================

def test_tc_eg_01_duplicate_username_registration_handled_gracefully(client, test_db):
    """TC-EG-01 (DEF-04): Duplicate username should show a friendly message, not crash (500)."""
    test_db.insert_user("alice", "Existing123", role="student")

    response = client.post(
        "/register",
        data={"username": "alice", "password": "Test1234"},
        follow_redirects=True,
    )

    assert response.status_code < 500
    assert b"already exists" in response.data.lower()


def test_tc_eg_02_special_characters_and_spaces_handled_safely(client):
    """TC-EG-02: Special characters and extra spaces save safely without crashing."""
    login_as(client, "admin", "admin123")

    response = client.post(
        "/add",
        data={"name": " O'Connor <test> ", "age": "22", "major": "IT & Systems"},
        follow_redirects=True,
    )

    assert response.status_code == 200
    assert b"O&#39;Connor" in response.data or b"O'Connor" in response.data
    assert b"&lt;test&gt;" in response.data
