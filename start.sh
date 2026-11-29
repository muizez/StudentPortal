#!/bin/bash
# ============================================================
# start.sh — Student Portal Launch Script
# ============================================================
# Usage: bash start.sh
# This script installs dependencies, seeds the admin user,
# and starts the Flask application on http://127.0.0.1:5000
# ============================================================

set -e

echo "============================================"
echo "  Student Portal — Startup Script"
echo "============================================"

# ----------------------------------------------------------
# Step 1: Install Python dependencies
# ----------------------------------------------------------
echo ""
echo "[1/3] Installing Python dependencies from requirements.txt..."

if command -v pip3 &>/dev/null; then
    pip3 install -r requirements.txt
elif command -v pip &>/dev/null; then
    pip install -r requirements.txt
else
    echo "ERROR: pip/pip3 not found. Please install pip first."
    exit 1
fi

echo "      Dependencies installed successfully."

# ----------------------------------------------------------
# Step 2: Seed admin user (if not already present)
# ----------------------------------------------------------
echo ""
echo "[2/3] Seeding admin user (if not already present)..."

python3 - <<'PYEOF'
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import Database

db = Database("students.db")

try:
    existing = db.fetch_user("admin")
    if existing:
        print("      Admin user already exists — skipping seed.")
    else:
        db.insert_user("admin", "admin123", role="admin")
        print("      Admin user created  =>  username: admin  |  password: admin123")
except Exception as e:
    print(f"      WARNING: Could not seed admin user: {e}")
PYEOF

# ----------------------------------------------------------
# Step 3: Start the Flask application
# ----------------------------------------------------------
echo ""
echo "[3/3] Starting Flask application on http://127.0.0.1:5000 ..."
echo "      Press Ctrl+C to stop the server."
echo ""

python3 app.py
