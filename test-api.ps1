# SSE3308 – test all CRUD endpoints (Windows PowerShell)
# Usage:
#   .\test-api.ps1                                   (tests local: http://localhost:8787)
#   .\test-api.ps1 https://student-api.YOURNAME.workers.dev   (tests deployed)
# If scripts are blocked, run once: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

param([string]$BaseUrl = "http://localhost:8787")
$ErrorActionPreference = "Stop"
$stamp = Get-Date -Format "HHmmss"

function Show($title, $obj) {
  Write-Host "`n=== $title ===" -ForegroundColor Cyan
  $obj | ConvertTo-Json -Depth 5
}

# Task 1: create three students
$ids = @()
foreach ($s in @(
  @{ name = "Aiman";  email = "aiman$stamp@example.com";  course = "SSE3308"; year = 2 },
  @{ name = "Siti";   email = "siti$stamp@example.com";   course = "SSE3308"; year = 3 },
  @{ name = "Rajesh"; email = "rajesh$stamp@example.com"; course = "SSE3308"; year = 1 }
)) {
  $r = Invoke-RestMethod -Method Post -Uri "$BaseUrl/students" -ContentType "application/json" -Body ($s | ConvertTo-Json)
  Show "CREATE $($s.name)" $r
  $ids += $r.id
}
$id = $ids[0]

# Task 2: read all
Show "READ ALL" (Invoke-RestMethod -Uri "$BaseUrl/students")

# Task 3: read one
Show "READ ONE (id $id)" (Invoke-RestMethod -Uri "$BaseUrl/students/$id")

# Task 4: update course
$upd = @{ name = "Aiman Updated"; email = "aiman$stamp@example.com"; course = "SSE3401"; year = 3 } | ConvertTo-Json
Show "UPDATE (id $id)" (Invoke-RestMethod -Method Put -Uri "$BaseUrl/students/$id" -ContentType "application/json" -Body $upd)
Show "READ AFTER UPDATE" (Invoke-RestMethod -Uri "$BaseUrl/students/$id")

# Task 5: delete
Show "DELETE (id $id)" (Invoke-RestMethod -Method Delete -Uri "$BaseUrl/students/$id")
Show "READ ALL AFTER DELETE" (Invoke-RestMethod -Uri "$BaseUrl/students")
