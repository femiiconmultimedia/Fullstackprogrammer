const express = require('express');
const db = require('./database');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// ============= API ROUTES =============

// Get all tasks
app.get('/api/tasks', (req, res) => {
  const { filter } = req.query;
  let query = "SELECT * FROM tasks";
  
  if (filter === 'active') {
    query += " WHERE completed = 0";
  } else if (filter === 'completed') {
    query += " WHERE completed = 1";
  }
  
  query += " ORDER BY created_at DESC";
  
  db.all(query, (err, tasks) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(tasks);
  });
});

// Get single task
app.get('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM tasks WHERE id = ?", [id], (err, task) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    res.json(task);
  });
});

// Create new task
app.post('/api/tasks', (req, res) => {
  const { title, description, priority } = req.body;
  
  if (!title || title.trim() === '') {
    res.status(400).json({ error: "Title is required" });
    return;
  }
  
  db.run(
    "INSERT INTO tasks (title, description, priority) VALUES (?, ?, ?)",
    [title, description || '', priority || 'medium'],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      db.get("SELECT * FROM tasks WHERE id = ?", [this.lastID], (err, task) => {
        res.status(201).json(task);
      });
    }
  );
});

// Update task
app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, completed, priority } = req.body;
  
  let updates = [];
  let values = [];
  
  if (title !== undefined) {
    updates.push("title = ?");
    values.push(title);
  }
  if (description !== undefined) {
    updates.push("description = ?");
    values.push(description);
  }
  if (completed !== undefined) {
    updates.push("completed = ?");
    values.push(completed ? 1 : 0);
  }
  if (priority !== undefined) {
    updates.push("priority = ?");
    values.push(priority);
  }
  
  if (updates.length === 0) {
    res.status(400).json({ error: "No fields to update" });
    return;
  }
  
  values.push(id);
  const query = `UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`;
  
  db.run(query, values, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    db.get("SELECT * FROM tasks WHERE id = ?", [id], (err, task) => {
      res.json(task);
    });
  });
});

// Delete task
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  
  db.run("DELETE FROM tasks WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: "Task deleted successfully", changes: this.changes });
  });
});

// Delete all completed tasks
app.delete('/api/tasks/completed/all', (req, res) => {
  db.run("DELETE FROM tasks WHERE completed = 1", function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: `Deleted ${this.changes} completed tasks` });
  });
});

// Serve the frontend for any other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`\n✅ Task Manager App is running!`);
  console.log(`📱 Open your browser and go to: http://localhost:${PORT}`);
  console.log(`\n📝 Features:`);
  console.log(`   • Add, edit, delete tasks`);
  console.log(`   • Mark tasks as complete/incomplete`);
  console.log(`   • Filter tasks (All/Active/Completed)`);
  console.log(`   • Set priority levels`);
  console.log(`   • Add descriptions to tasks`);
  console.log(`\n⚡ Press Ctrl+C to stop the server\n`);
});