const pool = require('./db');

async function migrate() {
  try {
    await pool.query('ALTER TABLE elections ADD COLUMN start_time DATETIME, ADD COLUMN end_time DATETIME');
    console.log('Migration successful: Added start_time and end_time to elections.');
  } catch (err) {
    if (err.code === 'ER_DUP_FIELDNAME') {
      console.log('Fields already exist.');
    } else {
      console.error(err);
    }
  } finally {
    process.exit(0);
  }
}

migrate();
