const express = require('express');
const cors = require('cors');
const pool = require('./db');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// 1. POST /login (student login using email)
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
  if (!email.endsWith('@college.edu')) return res.status(400).json({ error: "Only @college.edu emails are allowed." });

  try {
    const [rows] = await pool.query('SELECT * FROM students WHERE email = ?', [email]);
    if (rows.length > 0) {
      const match = await bcrypt.compare(password, rows[0].password);
      if (match) {
        const studentTemp = { ...rows[0], type: 'student' };
        delete studentTemp.password; // Don't send password back to fontend
        res.json(studentTemp);
      } else {
        res.status(401).json({ error: "Invalid email or password." });
      }
    } else {
      res.status(401).json({ error: "Invalid email or password. Student not found." });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 1.2 POST /signup (student registration)
app.post('/api/signup', async (req, res) => {
  const { name, email, password, department_id, year } = req.body;
  if (!name || !email || !password || !department_id || !year) {
    return res.status(400).json({ error: "All fields are required" });
  }
  if (!email.endsWith('@college.edu')) return res.status(400).json({ error: "Only @college.edu emails are allowed." });

  try {
    // Check if email already exists
    const [existing] = await pool.query('SELECT * FROM students WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email is already registered" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new student
    const [result] = await pool.query(
      'INSERT INTO students (name, email, password, department_id, year) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, department_id, year]
    );

    // Return the inserted student so they can be logged in immediately
    res.json({
      student_id: result.insertId,
      name,
      email,
      department_id,
      year,
      type: 'student'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 1.3 GET /departments (list departments for dropdown)
app.get('/api/departments', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM departments ORDER BY department_name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 1.5 POST /admin/login (admin authentication)
app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });

  try {
    const [rows] = await pool.query('SELECT * FROM admins WHERE email = ? AND password = ?', [email, password]);
    if (rows.length > 0) {
      res.json({ ...rows[0], type: 'admin' });
    } else {
      res.status(401).json({ error: "Invalid admin credentials." });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. GET /elections (list all elections)
app.get('/api/elections', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM elections ORDER BY start_time DESC, date DESC');
    
    // Autopilot engine to calculate status based on start_time and end_time
    const now = new Date();
    rows.forEach(row => {
      if (row.start_time && row.end_time) {
        const start = new Date(row.start_time);
        const end = new Date(row.end_time);
        
        if (now < start) {
          row.status = 'Upcoming';
        } else if (now >= start && now <= end) {
          row.status = 'Ongoing';
        } else {
          row.status = 'Completed';
        }
      }
    });

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. GET /candidates/:election_id (show candidates per election)
app.get('/api/candidates/:election_id', async (req, res) => {
  const { election_id } = req.params;
  try {
    const query = `
      SELECT c.*, s.name, s.email, d.department_name
      FROM candidates c
      JOIN students s ON c.student_id = s.student_id
      LEFT JOIN departments d ON s.department_id = d.department_id
      WHERE c.election_id = ?
    `;
    const [rows] = await pool.query(query, [election_id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. POST /vote (select and vote)
app.post('/api/vote', async (req, res) => {
  const { student_id, candidate_id, election_id } = req.body;

  try {
    // Check if the student has already voted in this election
    const [existing] = await pool.query(
      'SELECT * FROM votes WHERE student_id = ? AND election_id = ?',
      [student_id, election_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: "Already Voted" });
    }

    // Insert vote
    await pool.query(
      'INSERT INTO votes (student_id, candidate_id, election_id) VALUES (?, ?, ?)',
      [student_id, candidate_id, election_id]
    );
    res.json({ message: "Vote cast successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. GET /results/:election_id (show winner and vote count)
app.get('/api/results/:election_id', async (req, res) => {
  const { election_id } = req.params;
  try {
    // Count votes per candidate
    const query = `
      SELECT c.candidate_id, c.position, s.name, COUNT(v.vote_id) as vote_count
      FROM candidates c
      JOIN students s ON c.student_id = s.student_id
      LEFT JOIN votes v ON c.candidate_id = v.candidate_id
      WHERE c.election_id = ?
      GROUP BY c.candidate_id
      ORDER BY vote_count DESC
    `;
    const [rows] = await pool.query(query, [election_id]);
    
    // Auto calculate winner
    let winner = null;
    if (rows.length > 0 && rows[0].vote_count > 0) {
        winner = rows[0].name; // Top candidate
    }

    res.json({
      election_id,
      winner,
      results: rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. POST /admin/add-election
app.post('/api/admin/add-election', async (req, res) => {
  const { election_name, start_time, end_time } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO elections (election_name, start_time, end_time) VALUES (?, ?, ?)',
      [election_name, start_time, end_time]
    );
    res.json({ message: "Election added", election_id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 7. POST /admin/add-candidate
app.post('/api/admin/add-candidate', async (req, res) => {
  const { student_id, election_id, position, manifesto } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO candidates (student_id, election_id, position, manifesto) VALUES (?, ?, ?, ?)',
      [student_id, election_id, position, manifesto]
    );
    res.json({ message: "Candidate added", candidate_id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dashboard stats endpoint (optional helper)
app.get('/api/stats', async (req, res) => {
    try {
        const [elections] = await pool.query('SELECT COUNT(*) as count FROM elections');
        const [candidates] = await pool.query('SELECT COUNT(*) as count FROM candidates');
        const [votes] = await pool.query('SELECT COUNT(*) as count FROM votes');
        
        res.json({
            total_elections: elections[0].count,
            total_candidates: candidates[0].count,
            total_votes: votes[0].count
        });
    } catch(err) {
        res.status(500).json({error: err.message});
    }
});

// Admin deletion endpoints

// A1. DELETE /admin/elections/:id
app.delete('/api/admin/elections/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM elections WHERE election_id = ?', [req.params.id]);
    res.json({ message: "Election successfully cancelled/deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// A2. DELETE /admin/candidates/:id
app.delete('/api/admin/candidates/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM candidates WHERE candidate_id = ?', [req.params.id]);
    res.json({ message: "Candidate successfully removed" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// A3. GET /admin/students (List users to manage)
app.get('/api/admin/students', async (req, res) => {
  try {
    const query = `
      SELECT s.student_id, s.name, s.email, s.year, d.department_name
      FROM students s
      LEFT JOIN departments d ON s.department_id = d.department_id
      ORDER BY s.student_id DESC
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// A4. DELETE /admin/students/:id
app.delete('/api/admin/students/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM students WHERE student_id = ?', [req.params.id]);
    res.json({ message: "Student successfully removed" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// 8. GET /admin/votes (show all global votes)
app.get('/api/admin/votes', async (req, res) => {
  try {
    const query = `
      SELECT v.vote_id, v.vote_time, s.name as student_name, c.position, cand_s.name as candidate_name, e.election_name
      FROM votes v
      JOIN students s ON v.student_id = s.student_id
      JOIN candidates c ON v.candidate_id = c.candidate_id
      JOIN students cand_s ON c.student_id = cand_s.student_id
      JOIN elections e ON v.election_id = e.election_id
      ORDER BY v.vote_time DESC
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 9. GET /student/votes/:student_id
app.get('/api/student/votes/:student_id', async (req, res) => {
  const { student_id } = req.params;
  try {
    const query = `
      SELECT v.vote_time, c.position, cand_s.name as candidate_name, e.election_name, e.status
      FROM votes v
      JOIN candidates c ON v.candidate_id = c.candidate_id
      JOIN students cand_s ON c.student_id = cand_s.student_id
      JOIN elections e ON v.election_id = e.election_id
      WHERE v.student_id = ?
      ORDER BY v.vote_time DESC
    `;
    const [rows] = await pool.query(query, [student_id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 10. GET /api/candidates (list all candidates globally)
app.get('/api/candidates', async (req, res) => {
  try {
    const query = `
      SELECT c.*, s.name, e.election_name
      FROM candidates c
      JOIN students s ON c.student_id = s.student_id
      JOIN elections e ON c.election_id = e.election_id
      ORDER BY c.candidate_id DESC
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
