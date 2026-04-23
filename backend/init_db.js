const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDB() {
  let connection;
  try {
    // Connect without specifying a database to create it first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    console.log("Connected to MySQL server.");
    
    // Create database if not exists
    const dbName = process.env.DB_NAME || 'college_voting';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`Database '${dbName}' created or already exists.`);
    
    // Use the database
    await connection.query(`USE \`${dbName}\``);

    // Create Tables
    const createDepartmentsTable = `
      CREATE TABLE IF NOT EXISTS departments (
        department_id INT AUTO_INCREMENT PRIMARY KEY,
        department_name VARCHAR(100) NOT NULL
      )
    `;

    const createAdminsTable = `
      CREATE TABLE IF NOT EXISTS admins (
        admin_id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(100) NOT NULL
      )
    `;

    const createStudentsTable = `
      CREATE TABLE IF NOT EXISTS students (
        student_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        department_id INT,
        year INT,
        FOREIGN KEY (department_id) REFERENCES departments(department_id) ON DELETE SET NULL
      )
    `;

    const createElectionsTable = `
      CREATE TABLE IF NOT EXISTS elections (
        election_id INT AUTO_INCREMENT PRIMARY KEY,
        election_name VARCHAR(200) NOT NULL,
        date DATE,
        status ENUM('Upcoming', 'Ongoing', 'Completed') DEFAULT 'Upcoming'
      )
    `;

    const createCandidatesTable = `
      CREATE TABLE IF NOT EXISTS candidates (
        candidate_id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT,
        election_id INT,
        position VARCHAR(100),
        manifesto TEXT,
        FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
        FOREIGN KEY (election_id) REFERENCES elections(election_id) ON DELETE CASCADE
      )
    `;

    const createVotesTable = `
      CREATE TABLE IF NOT EXISTS votes (
        vote_id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT,
        candidate_id INT,
        election_id INT,
        vote_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY student_election_unique (student_id, election_id),
        FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
        FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id) ON DELETE CASCADE,
        FOREIGN KEY (election_id) REFERENCES elections(election_id) ON DELETE CASCADE
      )
    `;

    await connection.query(createDepartmentsTable);
    console.log("Table 'departments' created.");

    await connection.query(createAdminsTable);
    console.log("Table 'admins' created.");

    await connection.query(createStudentsTable);
    console.log("Table 'students' created.");

    await connection.query(createElectionsTable);
    console.log("Table 'elections' created.");

    await connection.query(createCandidatesTable);
    console.log("Table 'candidates' created.");

    await connection.query(createVotesTable);
    console.log("Table 'votes' created.");

    // Seed dummy data if departments table is empty
    const [deptRows] = await connection.query('SELECT COUNT(*) as count FROM departments');
    if (deptRows[0].count === 0) {
      console.log("Seeding initial data...");
      await connection.query(`INSERT INTO admins (email, password) VALUES ('admin@college.edu', 'admin123')`);
      await connection.query(`INSERT INTO departments (department_name) VALUES ('Computer Science'), ('Electrical Engineering'), ('Mechanical Engineering')`);
      await connection.query(`INSERT INTO students (name, email, department_id, year) VALUES 
        ('John Doe', 'john@college.edu', 1, 3),
        ('Jane Smith', 'jane@college.edu', 1, 3),
        ('Alice Johnson', 'alice@college.edu', 2, 2),
        ('Admin User', 'admin@college.edu', 1, 4)
      `);
      await connection.query(`INSERT INTO elections (election_name, date, status) VALUES 
        ('Student Council 2026', '2026-05-15', 'Ongoing'),
        ('Cultural Secretary 2026', '2026-05-20', 'Upcoming')
      `);
      await connection.query(`INSERT INTO candidates (student_id, election_id, position, manifesto) VALUES 
        (1, 1, 'President', 'Better campus wifi and extended library hours.'),
        (2, 1, 'President', 'More extracurricular activities and funding for clubs.')
      `);
      console.log("Initial data seeded.");
    }
    
    console.log("Database initialization completed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Error initializing database:", err);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDB();
