import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Label } from 'recharts';
import { Trash2, Sun, Moon, User } from 'lucide-react';
import './App.css';

function App() {
  // ১. স্টেট এবং লোকাল স্টোরেজ লজিক
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('my_finance_data');
    return saved ? JSON.parse(saved) : [];
  });

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', type: 'expense' });

  // ২. থিম এবং ডেটা সেভ করা
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('my_finance_data', JSON.stringify(transactions));
  }, [transactions]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const addTransaction = (e) => {
    e.preventDefault();
    if (!form.title || !form.amount) return;

    const newEntry = {
      ...form,
      id: Date.now(),
      amount: parseFloat(form.amount),
      date: new Date().toLocaleDateString()
    };

    setTransactions([newEntry, ...transactions]);
    setForm({ title: '', amount: '', category: 'Food', type: 'expense' });
  };

  const deleteItem = (id) => setTransactions(transactions.filter(t => t.id !== id));

  // ৩. ক্যালকুলেশন
  const income = transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
  const balance = income - expense;

  // ৪. চার্ট ডেটা
  const chartData = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const found = acc.find(item => item.name === t.category);
      if (found) found.value += t.amount;
      else acc.push({ name: t.category, value: t.amount });
      return acc;
    }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  const categories = {
    expense: ["Food", "Rent", "Transport", "Shopping", "Entertainment"],
    income: ["Salary", "Bonus", "Freelance", "Investment"]
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="top-nav">
        <div className="nav-brand"><strong>FinanceFlow</strong> | Your Dashboard</div>
        <div className="nav-actions">
          <button onClick={toggleTheme} className="theme-btn">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <div className="user-icon"><User size={20} /></div>
        </div>
      </nav>

      <div className="dashboard-grid">
        {/* Left Side */}
        <div className="left-panel">
          <div className="card balance-card">
            <span className="label">Total Balance</span>
            <h1 className="main-balance">₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h1>
            <div className="stat-row">
              <div className="stat-item green">Income ↑ ₹{income}</div>
              <div className="stat-item red">Expenses ↓ ₹{expense}</div>
            </div>
          </div>

          <div className="card chart-card">
            <div className="card-header">
              <h3>Spending Breakdown</h3>
              <select className="date-select"><option>April 2026</option></select>
            </div>
            <div className="chart-flex">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie 
                    data={chartData} 
                    innerRadius={65} 
                    outerRadius={85} 
                    dataKey="value" 
                    paddingAngle={3}
                    stroke="none"
                  >
                    {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    <Label 
                      value={`₹${expense}`} 
                      position="center" 
                      className="chart-label-total"
                    />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="legend-custom">
                {chartData.map((entry, i) => (
                  <div key={i} className="legend-item">
                    <span className="color-box" style={{ background: COLORS[i % COLORS.length] }}></span>
                    <span>{entry.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="right-panel">
          <div className="card form-card">
            <h3>Quick Add Transaction</h3>
            <form onSubmit={addTransaction}>
              <input type="text" placeholder="Title (e.g. Coffee)" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
              <div className="input-group">
                <input type="number" placeholder="Amount" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} >
                  {categories[form.type].map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="type-selection">
                <label className={`type-label ${form.type === 'expense' ? 'active' : ''}`}>
                  <input type="radio" checked={form.type === 'expense'} onChange={() => setForm({...form, type: 'expense', category: categories.expense[0]})} /> Expense
                </label>
                <label className={`type-label ${form.type === 'income' ? 'active' : ''}`}>
                  <input type="radio" checked={form.type === 'income'} onChange={() => setForm({...form, type: 'income', category: categories.income[0]})} /> Income
                </label>
              </div>
              <button type="submit" className="add-btn">+ Add Transaction</button>
            </form>
          </div>

          <div className="card list-card">
            <h3>Recent Transactions</h3>
            <div className="table-wrapper">
              <table className="trans-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id}>
                      <td>{t.date.split('/')[1]} Apr</td>
                      <td>{t.category}</td>
                      <td className={t.type === 'income' ? 'text-green' : 'text-red'}>
                        {t.type === 'income' ? '+' : '-'}₹{t.amount}
                      </td>
                      <td>
                        <button className="del-btn" onClick={() => deleteItem(t.id)}><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;