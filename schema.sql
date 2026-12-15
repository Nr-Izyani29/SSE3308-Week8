-- SSE3308 Student API schema
-- Includes the Challenge column "year" (study year, optional).
CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  course TEXT NOT NULL,
  year INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
