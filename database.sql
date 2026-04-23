CREATE DATABASE IF NOT EXISTS college_voting;
USE college_voting;

CREATE TABLE IF NOT EXISTS admins (
  admin_id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS departments (
  department_id INT AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  department_id INT,
  year INT CHECK (year BETWEEN 1 AND 4),
  FOREIGN KEY (department_id) REFERENCES departments(department_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS elections (
  election_id INT AUTO_INCREMENT PRIMARY KEY,
  election_name VARCHAR(200) NOT NULL,
  start_time DATETIME,
  end_time DATETIME,
  date DATE,
  status ENUM('Upcoming', 'Ongoing', 'Completed') DEFAULT 'Upcoming'
);

CREATE TABLE IF NOT EXISTS candidates (
  candidate_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  election_id INT,
  position VARCHAR(100),
  manifesto TEXT,
  UNIQUE(student_id, election_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  FOREIGN KEY (election_id) REFERENCES elections(election_id) ON DELETE CASCADE
);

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
);

-- Fresh Seed Data --
INSERT INTO admins (email, password) VALUES ('admin@college.edu', 'admin123');

INSERT INTO departments (department_name) VALUES 
('Computer Science'), 
('Electrical Engineering'), 
('Mechanical Engineering'),
('Civil Engineering'),
('Biotechnology');

-- Note: All student accounts below use the password: 'password123'
-- The stored string is the bcrypt hash of 'password123'
INSERT INTO students (name, email, password, department_id, year) VALUES 
('John Doe', 'john.doe@college.edu', '$2b$10$cffsayDPBvIuYsm6xF7Rj.5RUZ/TFEzCUt8HDQA1sSlTmVJQ1rl7K', 1, 3),
('Jane Smith', 'jane.smith@college.edu', '$2b$10$cffsayDPBvIuYsm6xF7Rj.5RUZ/TFEzCUt8HDQA1sSlTmVJQ1rl7K', 1, 3),
('Alice Johnson', 'alice.johnson@college.edu', '$2b$10$cffsayDPBvIuYsm6xF7Rj.5RUZ/TFEzCUt8HDQA1sSlTmVJQ1rl7K', 2, 2),
('Bob Brown', 'bob.brown@college.edu', '$2b$10$cffsayDPBvIuYsm6xF7Rj.5RUZ/TFEzCUt8HDQA1sSlTmVJQ1rl7K', 3, 1),
('Charlie Davis', 'charlie.davis@college.edu', '$2b$10$cffsayDPBvIuYsm6xF7Rj.5RUZ/TFEzCUt8HDQA1sSlTmVJQ1rl7K', 4, 4);

INSERT INTO elections (election_name, date, status, start_time, end_time) VALUES 
('Student Council Election 2026', '2026-05-15', 'Upcoming', '2026-05-15 08:00:00', '2026-05-15 18:00:00'),
('Department Representatives 2026', '2026-06-01', 'Upcoming', '2026-06-01 09:00:00', '2026-06-01 17:00:00');

INSERT INTO candidates (student_id, election_id, position, manifesto) VALUES 
(1, 1, 'President', 'I will advocate for better campus facilities and a dynamic student life.'),
(2, 1, 'President', 'My focus is on academic excellence, more study funding, and career fairs.'),
(3, 2, 'CS Dept Rep', 'Representation matters. Let us get more tech seminars.'),
(4, 2, 'EE Dept Rep', 'Improving lab equipment and establishing coding groups for EE.');

-- Auto-logged from application at 19/4/2026, 3:44:54 pm
INSERT INTO students (name, email, password, department_id, year) VALUES ('Kalyan', 'kalyan_bade@college.edu', '$2b$10$Swk5xeJbzNTRwCPXtcHjgOdlUQksNq9.HiYnA0jfr9Su8o4qJr.8m', '1', '2');

-- Auto-logged from application at 20/4/2026, 11:14:29 pm
INSERT INTO students (name, email, password, department_id, year) VALUES ('p harsha', 'pothi_harsha@college.edu', '$2b$10$BKROKwRNRIN88HHTofhGWemzeUs1ChwFsY77NMIAJkZa2ZuyCewcu', '1', '2');

-- Auto-logged from application at 20/4/2026, 11:15:30 pm
INSERT INTO students (name, email, password, department_id, year) VALUES ('g harsha', 'gunna_harsha@college.edu', '$2b$10$5iA6MU7.NmclRaFAR15eP.VjEnEqImN0ETw7odfjXyEuoxlBtnl/q', '1', '2');

-- Auto-logged from application at 20/4/2026, 11:17:00 pm
INSERT INTO elections (election_name, start_time, end_time) VALUES ('Sports Council', '2026-04-20T23:20', '2026-04-20T23:30');

-- Auto-logged from application at 20/4/2026, 11:17:47 pm
INSERT INTO candidates (student_id, election_id, position, manifesto) VALUES ('6', '3', 'President', 'provides more play time');

-- Auto-logged from application at 20/4/2026, 11:18:39 pm
INSERT INTO candidates (student_id, election_id, position, manifesto) VALUES ('8', '3', 'president', 'good play ground');

-- Auto-logged from application at 20/4/2026, 11:20:41 pm
INSERT INTO votes (student_id, candidate_id, election_id) VALUES (6, 5, '3');

-- Auto-logged from application at 20/4/2026, 11:20:59 pm
INSERT INTO votes (student_id, candidate_id, election_id) VALUES (8, 6, '3');

-- Auto-logged from application at 20/4/2026, 11:21:38 pm
INSERT INTO votes (student_id, candidate_id, election_id) VALUES (7, 6, '3');

-- Auto-logged from application at 21/4/2026, 11:24:22 am
INSERT INTO elections (election_name, start_time, end_time) VALUES ('gym president', '2026-04-21T11:26', '2026-04-21T11:35');

-- Auto-logged from application at 21/4/2026, 11:24:51 am
INSERT INTO candidates (student_id, election_id, position, manifesto) VALUES ('6', '4', 'president', 'maitain hygiene');

-- Auto-logged from application at 21/4/2026, 11:25:13 am
INSERT INTO candidates (student_id, election_id, position, manifesto) VALUES ('5', '4', 'president', 'more equipment');

-- Auto-logged from application at 21/4/2026, 11:26:09 am
INSERT INTO votes (student_id, candidate_id, election_id) VALUES (6, 7, '4');

-- Auto-logged from application at 21/4/2026, 11:26:40 am
INSERT INTO votes (student_id, candidate_id, election_id) VALUES (8, 8, '4');

-- Auto-logged from application at 21/4/2026, 11:27:02 am
INSERT INTO votes (student_id, candidate_id, election_id) VALUES (7, 7, '4');

-- Auto-logged from application at 21/4/2026, 11:28:44 am
DELETE FROM elections WHERE election_id = '1';
