const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database file in project root
const dbPath = path.join(__dirname, 'tasks.db');
const db = new sqlite3.Database(dbPath);

// Create tasks table if it doesn't exist
db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    completed INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    priority TEXT DEFAULT 'medium'
  )
`);

// Add some sample tasks for demonstration
db.get("SELECT COUNT(*) as count FROM tasks", (err, row) => {
  if (!err && row.count === 0) {
    const sampleTasks = [
      "Learn full stack development",
      "Build a task manager app",
      "Deploy to production"
    ];
    
    sampleTasks.forEach(task => {
      db.run("INSERT INTO tasks (title) VALUES (?)", [task]);
    });
    console.log("✓ Sample tasks added to database");
  }
});

module.exports = db;