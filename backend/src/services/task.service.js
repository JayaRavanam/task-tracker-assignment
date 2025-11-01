const { getDb } = require('../db/db');

/**
 * Create a new task
 * @param {Object} task {title, description, priority, due_date, status}
 */
function createTask(task) {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO tasks (title, description, priority, due_date, status)
     VALUES (@title, @description, @priority, @due_date, @status)`
  );
  const info = stmt.run({
    title: task.title,
    description: task.description || '',
    priority: task.priority || 'Medium',
    due_date: task.due_date,
    status: task.status || 'Open'
  });
  return getTaskById(info.lastInsertRowid);
}

function getTaskById(id) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  return row || null;
}


function listTasks({ status, priority, sort, order }) {
  const db = getDb();
  let sql = 'SELECT * FROM tasks';
  const clauses = [];
  const params = [];

  if (status) {
    clauses.push('status = ?');
    params.push(status);
  }
  if (priority) {
    clauses.push('priority = ?');
    params.push(priority);
  }
  if (clauses.length) {
    sql += ' WHERE ' + clauses.join(' AND ');
  }

  const allowedSort = ['due_date', 'created_at', 'priority'];
  if (sort && allowedSort.includes(sort)) {
    const ord = order && order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    sql += ` ORDER BY ${sort} ${ord}`;
  } else {
   
    sql += ' ORDER BY due_date ASC';
  }

  const stmt = db.prepare(sql);
  const rows = stmt.all(...params);
  return rows;
}


function updateTask(id, changes) {
  const db = getDb();
  const allowed = [];
  const params = [];

  if (changes.status) {
    allowed.push('status = ?');
    params.push(changes.status);
  }
  if (changes.priority) {
    allowed.push('priority = ?');
    params.push(changes.priority);
  }
  if (changes.title) {
    allowed.push('title = ?');
    params.push(changes.title);
  }
  if (changes.description !== undefined) {
    allowed.push('description = ?');
    params.push(changes.description);
  }
  if (changes.due_date) {
    allowed.push('due_date = ?');
    params.push(changes.due_date);
  }

  if (!allowed.length) {
    return getTaskById(id);
  }

  const sql = `UPDATE tasks SET ${allowed.join(', ')} WHERE id = ?`;
  params.push(id);
  const stmt = db.prepare(sql);
  stmt.run(...params);

  return getTaskById(id);
}

function countTasksByStatus(status) {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE status = ?').get(status);
  return row.c;
}

function countTasksByPriority() {
  const db = getDb();
  const rows = db.prepare('SELECT priority, COUNT(*) as c FROM tasks GROUP BY priority').all();
  const out = { Low: 0, Medium: 0, High: 0 };
  rows.forEach(r => { out[r.priority] = r.c; });
  return out;
}

function countDueSoon(days = 3) {
  const db = getDb();

  const stmt = db.prepare(
    `SELECT COUNT(*) as c FROM tasks
     WHERE DATE(due_date) <= DATE('now','+${days} days') AND status != 'Done'`
  );
  const row = stmt.get();
  return row.c;
}

function totalOpenTasks() {
  const db = getDb();
  const row = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE status = 'Open'`).get();
  return row.c;
}

module.exports = {
  createTask,
  getTaskById,
  listTasks,
  updateTask,
  countTasksByStatus,
  countTasksByPriority,
  countDueSoon,
  totalOpenTasks
};
