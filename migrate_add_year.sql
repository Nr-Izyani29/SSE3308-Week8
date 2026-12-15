-- Use this ONLY if you already created the students table WITHOUT the year column.
-- Running it twice gives "duplicate column name: year" (that just means it's already done).
ALTER TABLE students ADD COLUMN year INTEGER;
