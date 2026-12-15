// SSE3308 – Cloudflare Workers + D1 Student CRUD API
// Includes the Challenge: "year" column stored and returned by the API.

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS
    }
  });
}

// Validates the request body for POST and PUT.
// Returns { error } or { value: { name, email, course, year } }.
function validateStudent(body) {
  if (!body || typeof body !== "object") {
    return { error: "Request body must be a JSON object" };
  }
  const { name, email, course, year } = body;
  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !email.trim() ||
    typeof course !== "string" || !course.trim()
  ) {
    return { error: "name, email and course are required strings" };
  }
  // year is optional; if given it must be a whole number from 1 to 10
  let yearValue = null;
  if (year !== undefined && year !== null && year !== "") {
    yearValue = Number(year);
    if (!Number.isInteger(yearValue) || yearValue < 1 || yearValue > 10) {
      return { error: "year must be a whole number from 1 to 10" };
    }
  }
  return {
    value: {
      name: name.trim(),
      email: email.trim(),
      course: course.trim(),
      year: yearValue
    }
  };
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean);

    // Root endpoint
    if (parts.length === 0 && request.method === "GET") {
      return json({
        message: "SSE3308 Student API",
        endpoints: [
          "GET /students",
          "GET /students/:id",
          "POST /students",
          "PUT /students/:id",
          "DELETE /students/:id"
        ]
      });
    }

    if (parts[0] !== "students" || parts.length > 2) {
      return json({ error: "Not found" }, 404);
    }

    const id = parts.length === 2 ? Number(parts[1]) : null;
    if (id !== null && (!Number.isInteger(id) || id <= 0)) {
      return json({ error: "Invalid student ID" }, 400);
    }

    try {
      // READ: GET /students
      if (request.method === "GET" && id === null) {
        const result = await env.DB.prepare(
          "SELECT * FROM students ORDER BY id DESC"
        ).all();
        return json({ students: result.results });
      }

      // READ: GET /students/:id
      if (request.method === "GET" && id !== null) {
        const student = await env.DB.prepare(
          "SELECT * FROM students WHERE id = ?"
        ).bind(id).first();
        if (!student) return json({ error: "Student not found" }, 404);
        return json(student);
      }

      // CREATE: POST /students
      if (request.method === "POST" && id === null) {
        const body = await readJson(request);
        if (body === undefined) return json({ error: "Invalid JSON body" }, 400);
        const check = validateStudent(body);
        if (check.error) return json({ error: check.error }, 400);
        const { name, email, course, year } = check.value;

        const result = await env.DB.prepare(
          "INSERT INTO students (name, email, course, year) VALUES (?, ?, ?, ?)"
        ).bind(name, email, course, year).run();

        return json({
          message: "Student created",
          id: result.meta.last_row_id
        }, 201);
      }

      // UPDATE: PUT /students/:id
      if (request.method === "PUT" && id !== null) {
        const body = await readJson(request);
        if (body === undefined) return json({ error: "Invalid JSON body" }, 400);
        const check = validateStudent(body);
        if (check.error) return json({ error: check.error }, 400);
        const { name, email, course, year } = check.value;

        const result = await env.DB.prepare(
          "UPDATE students SET name = ?, email = ?, course = ?, year = ? WHERE id = ?"
        ).bind(name, email, course, year, id).run();

        if (result.meta.changes === 0) {
          return json({ error: "Student not found" }, 404);
        }
        return json({ message: "Student updated", id });
      }

      // DELETE: DELETE /students/:id
      if (request.method === "DELETE" && id !== null) {
        const result = await env.DB.prepare(
          "DELETE FROM students WHERE id = ?"
        ).bind(id).run();

        if (result.meta.changes === 0) {
          return json({ error: "Student not found" }, 404);
        }
        return json({ message: "Student deleted", id });
      }

      return json({ error: "Method not allowed for this endpoint" }, 405);
    } catch (error) {
      // Duplicate email -> 409 instead of a generic 500
      if (String(error && error.message).includes("UNIQUE constraint failed")) {
        return json({ error: "A student with this email already exists" }, 409);
      }
      // Log details for the developer; do not expose SQL or secrets to clients.
      console.error(error);
      return json({ error: "Internal server error" }, 500);
    }
  }
};
