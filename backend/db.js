const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'college_voting',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Wrap the pool.query to intercept and log modifications directly into database.sql
const originalQuery = pool.query;
pool.query = async function (sql, values) {
  // Execute the query on the real database first
  const result = await originalQuery.apply(this, [sql, values]);
  
  // If the query modifies data, write it to database.sql!
  const upperSql = sql.trim().toUpperCase();
  if (upperSql.startsWith('INSERT') || upperSql.startsWith('UPDATE') || upperSql.startsWith('DELETE')) {
    // Format the query with actual values (e.g., replace ? with 'John')
    const formattedQuery = mysql.format(sql, values);
    
    // Path to the master database.sql file in your project root
    const sqlFilePath = path.join(__dirname, '../database.sql');
    const logEntry = `\n-- Auto-logged from application at ${new Date().toLocaleString()}\n${formattedQuery};\n`;
    
    try {
      // Append the SQL command dynamically to the end of your .sql file
      fs.appendFileSync(sqlFilePath, logEntry);
    } catch (err) {
      console.error("Failed to append to database.sql:", err);
    }
  }
  
  return result;
};

module.exports = pool;
