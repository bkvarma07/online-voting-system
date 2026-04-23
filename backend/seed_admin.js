const mysql = require('mysql2/promise');
require('dotenv').config();

async function seedAdmin() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    const [rows] = await connection.query("SELECT * FROM admins WHERE email='admin@college.edu'");
    if (rows.length === 0) {
      await connection.query("INSERT INTO admins (email, password) VALUES ('admin@college.edu', 'admin123')");
      console.log('✅ Admin credentials successfully registered!');
    } else {
      console.log('Admin already exists.');
    }
  } catch (err) {
    console.error(err);
  } finally {
    await connection.end();
  }
}

seedAdmin();
