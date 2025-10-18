import { useEffect, useState } from 'react';

interface Task {
  id: string;
  title: string;
  done: boolean;
}

export default function TasksPanel() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('tasks');
    if (stored) {
      try { setTasks(JSON.parse(stored)); } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    const title = input.trim();
    if (!title) return;
    setTasks(prev => [...prev, { id: crypto.randomUUID(), title, done: false }]);
    setInput('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">My Tasks</h3>
      <div className="flex gap-2 mb-4">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') addTask(); }}
          placeholder="Add a task..."
          className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button onClick={addTask} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
      </div>
      <div className="space-y-2">
        {tasks.length === 0 && (
          <div className="text-sm text-gray-500">No tasks yet. Add your first task!</div>
        )}
        {tasks.map(task => (
          <div key={task.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
              <span className={task.done ? 'line-through text-gray-400' : 'text-gray-800'}>{task.title}</span>
            </label>
            <button onClick={() => removeTask(task.id)} className="text-sm text-red-500 hover:underline">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
