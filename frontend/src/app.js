const BACKEND = (window.location.hostname === 'localhost') ? 'http://localhost:3000' : 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
  initForm();
  loadTasks();
  loadInsights();

  document.getElementById('applyFilters').addEventListener('click', () => {
    loadTasks();
  });
});

function initForm() {
  const form = document.getElementById('taskForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const priority = document.getElementById('priority').value;
    const due_date = document.getElementById('due_date').value;
    const msg = document.getElementById('formMsg');

    if (!title || !due_date || !priority) {
      msg.textContent = 'Title, priority and due date are required.';
      return;
    }
    msg.textContent = 'Creating...';

    try {
      const res = await fetch(`${BACKEND}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, priority, due_date })
      });
      if (!res.ok) {
        const body = await res.json();
        msg.textContent = 'Error: ' + (body.error || res.statusText);
        return;
      }
      const task = await res.json();
      msg.textContent = 'Created!';
      form.reset();
      loadTasks();
      loadInsights();
      setTimeout(() => msg.textContent = '', 2000);
    } catch (err) {
      console.error(err);
      msg.textContent = 'Failed to create task';
    }
  });
}

async function loadTasks() {
  const status = document.getElementById('filterStatus').value;
  const priority = document.getElementById('filterPriority').value;
  const sort = document.getElementById('sortBy').value;
  const order = document.getElementById('sortOrder').value;

  let url = `${BACKEND}/tasks?sort=${encodeURIComponent(sort)}&order=${encodeURIComponent(order)}`;
  if (status) url += `&status=${encodeURIComponent(status)}`;
  if (priority) url += `&priority=${encodeURIComponent(priority)}`;

  const list = document.getElementById('tasksList');
  list.textContent = 'Loading...';

  try {
    const res = await fetch(url);
    if (!res.ok) {
      list.textContent = 'Failed to load tasks';
      return;
    }
    const tasks = await res.json();
    renderTasks(tasks);
  } catch (err) {
    console.error(err);
    list.textContent = 'Error loading tasks';
  }
}

function renderTasks(tasks) {
  const container = document.getElementById('tasksList');
  container.innerHTML = '';
  if (!tasks || tasks.length === 0) {
    container.innerHTML = '<div class="muted">No tasks found</div>';
    return;
  }

  tasks.forEach(t => {
    const div = document.createElement('div');
    div.className = 'task';
    div.innerHTML = `
      <div>
        <div style="font-weight:600">${escapeHtml(t.title)}</div>
        <div class="meta">${escapeHtml(t.description || '')}</div>
        <div class="meta">Due: ${t.due_date} • Priority: ${t.priority} • Status: ${t.status}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
        <button class="small-btn" data-id="${t.id}" data-action="toggleStatus">${t.status === 'Done' ? 'Reopen' : 'Mark Done'}</button>
        <select class="small-btn" data-id="${t.id}" data-action="setPriority">
          <option ${t.priority === 'Low' ? 'selected':''}>Low</option>
          <option ${t.priority === 'Medium' ? 'selected':''}>Medium</option>
          <option ${t.priority === 'High' ? 'selected':''}>High</option>
        </select>
      </div>
    `;

    div.querySelector('[data-action="toggleStatus"]').addEventListener('click', (ev) => {
      const id = ev.target.getAttribute('data-id');
      const newStatus = t.status === 'Done' ? 'Open' : 'Done';
      patchTask(id, { status: newStatus });
    });
    div.querySelector('[data-action="setPriority"]').addEventListener('change', (ev) => {
      const id = ev.target.getAttribute('data-id');
      const newPriority = ev.target.value;
      patchTask(id, { priority: newPriority });
    });

    container.appendChild(div);
  });
}

async function patchTask(id, changes) {
  try {
    const res = await fetch(`${BACKEND}/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes)
    });
    if (!res.ok) {
      console.error('Patch failed', await res.text());
      return;
    }
    await loadTasks();
    await loadInsights();
  } catch (err) {
    console.error(err);
  }
}

async function loadInsights() {
  const el = document.getElementById('insights');
  el.textContent = 'Loading...';
  try {
    const res = await fetch(`${BACKEND}/insights`);
    if (!res.ok) {
      el.textContent = 'Failed to load insights';
      return;
    }
    const data = await res.json();
    el.innerHTML = `<div style="font-weight:600">${escapeHtml(data.summary)}</div>
      <div class="muted">Open: ${data.totalOpen} • High: ${data.priorityDistribution.high} • Medium: ${data.priorityDistribution.medium} • Low: ${data.priorityDistribution.low}</div>`;
  } catch (err) {
    console.error(err);
    el.textContent = 'Error loading insights';
  }
}

function escapeHtml(s) {
  if (!s) return '';
  return s.replace(/[&<>"']/g, (m) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m]);
}
