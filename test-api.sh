#!/usr/bin/env bash
# SSE3308 – test all CRUD endpoints (macOS / Linux / Git Bash)
# Usage: ./test-api.sh [BASE_URL]   (default http://localhost:8787)
BASE="${1:-http://localhost:8787}"
S=$(date +%H%M%S)
H='Content-Type: application/json'

echo "=== CREATE x3 ==="
R=$(curl -s -X POST "$BASE/students" -H "$H" -d "{\"name\":\"Aiman\",\"email\":\"aiman$S@example.com\",\"course\":\"SSE3308\",\"year\":2}"); echo "$R"
ID=$(echo "$R" | sed -E 's/.*"id":([0-9]+).*/\1/')
curl -s -X POST "$BASE/students" -H "$H" -d "{\"name\":\"Siti\",\"email\":\"siti$S@example.com\",\"course\":\"SSE3308\",\"year\":3}"; echo
curl -s -X POST "$BASE/students" -H "$H" -d "{\"name\":\"Rajesh\",\"email\":\"rajesh$S@example.com\",\"course\":\"SSE3308\",\"year\":1}"; echo

echo "=== READ ALL ==="; curl -s "$BASE/students"; echo
echo "=== READ ONE ($ID) ==="; curl -s "$BASE/students/$ID"; echo
echo "=== UPDATE ($ID) ==="
curl -s -X PUT "$BASE/students/$ID" -H "$H" -d "{\"name\":\"Aiman Updated\",\"email\":\"aiman$S@example.com\",\"course\":\"SSE3401\",\"year\":3}"; echo
curl -s "$BASE/students/$ID"; echo
echo "=== DELETE ($ID) ==="; curl -s -X DELETE "$BASE/students/$ID"; echo
echo "=== READ ALL AFTER DELETE ==="; curl -s "$BASE/students"; echo
