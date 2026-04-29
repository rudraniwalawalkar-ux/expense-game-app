import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ExpenseCalendar from '../components/Calendar';

function Dashboard() {
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [showForm, setShowForm] = useState(false);
  const [newBalance, setNewBalance] = useState('');
  const [savingsTarget, setSavingsTarget] = useState(() => {
    const saved = localStorage.getItem('savingsTarget');
    return saved ? Number(saved) : 10000;
  });
  const [showTargetSetup, setShowTargetSetup] = useState(false);
  const [tempTarget, setTempTarget] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeDesc, setIncomeDesc] = useState('');

  const API = axios.create({ baseURL: 'http://localhost:5000/api' });

  API.interceptors.request.use((req) => {
    const token = localStorage.getItem('token');
    if (token) {
      req.headers['x-auth-token'] = token;
    }
    return req;
  });

  useEffect(() => {
    loadUserAndExpenses();
    setTimeout(() => {
      checkLevelAndPoints();
    }, 500);
  }, []);

  const loadUserAndExpenses = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const userRes = await API.get('/auth/me');
      setUser(userRes.data);
      localStorage.setItem('user', JSON.stringify(userRes.data));

      const expenseRes = await API.get('/expenses');
      setExpenses(expenseRes.data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkLevelAndPoints = async () => {
    try {
      const res = await API.post('/auth/check-level');
      if (res.data.pointsEarned > 0) {
        const message = res.data.levelUp 
          ? `🎉 ${res.data.message} 🎉` 
          : `✨ ${res.data.message} ✨`;
        
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: linear-gradient(135deg, #885633 0%, #a37b47 100%);
          color: white;
          padding: 12px 24px;
          border-radius: 40px;
          font-weight: 500;
          z-index: 1000;
          animation: slideIn 0.3s ease;
          box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
          notification.style.animation = 'slideOut 0.3s ease';
          setTimeout(() => notification.remove(), 300);
        }, 3000);
        
        loadUserAndExpenses();
      }
    } catch (err) {
      console.error('Level check error:', err);
    }
  };

  const handleSetBalance = async (e) => {
    e.preventDefault();
    if (!newBalance || newBalance < 0) return;
    
    try {
      const res = await API.put('/auth/balance', { balance: Number(newBalance) });
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setNewBalance('');
      setError('');
      await checkLevelAndPoints();
    } catch (err) {
      setError('Failed to set balance');
    }
  };

  const handleSetTarget = (e) => {
    e.preventDefault();
    if (!tempTarget || tempTarget < 0) return;
    const targetAmount = Number(tempTarget);
    setSavingsTarget(targetAmount);
    localStorage.setItem('savingsTarget', targetAmount);
    setShowTargetSetup(false);
    setTempTarget('');
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!title || !amount) return;
    
    try {
      const response = await API.post('/expenses', { title, amount: Number(amount), category });
      
     if (response.data.pointsDeducted > 0) {
  // Check if balance after expense is below target
  const newBalance = response.data.newBalance;
  const target = savingsTarget;
  
  let message = `⚠️ -${response.data.pointsDeducted} points!`;
  if (newBalance < target) {
    message = `⚠️ -${response.data.pointsDeducted} points! Balance below target!`;
  } else {
    message = `⚠️ -${response.data.pointsDeducted} points! Penalty for spending!`;
  }
  if (response.data.levelDown) {
  const levelDownNotification = document.createElement('div');
  levelDownNotification.textContent = `⬇️ Level Down! You are now Level ${response.data.newLevel}! ⬇️`;
  levelDownNotification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    color: white;
    padding: 12px 24px;
    border-radius: 40px;
    font-weight: 500;
    z-index: 1000;
    animation: slideIn 0.3s ease;
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  `;
  document.body.appendChild(levelDownNotification);
  
  setTimeout(() => {
    levelDownNotification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => levelDownNotification.remove(), 300);
  }, 3000);
}
  
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    color: white;
    padding: 12px 24px;
    border-radius: 40px;
    font-weight: 500;
    z-index: 1000;
    animation: slideIn 0.3s ease;
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  `;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}
      
      setTitle('');
      setAmount('');
      setCategory('Food');
      setShowForm(false);
      loadUserAndExpenses();
      
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding expense');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleAddIncome = async (e) => {
    e.preventDefault();
    if (!incomeAmount || incomeAmount <= 0) return;
    
    try {
      const response = await API.post('/auth/income', { 
        amount: Number(incomeAmount), 
        description: incomeDesc || 'Income' 
      });
      
      const notification = document.createElement('div');
      notification.textContent = `💰 +₹${incomeAmount} added to balance!`;
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
        padding: 12px 24px;
        border-radius: 40px;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      `;
      document.body.appendChild(notification);
      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
      }, 3000);
      
      setIncomeAmount('');
      setIncomeDesc('');
      setShowIncomeForm(false);
      loadUserAndExpenses();
      await checkLevelAndPoints();
    } catch (err) {
      setError('Failed to add income');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteExpense = async (id) => {
    if (window.confirm('Delete this expense?')) {
      try {
        await API.delete(`/expenses/${id}`);
        loadUserAndExpenses();
        await checkLevelAndPoints();
      } catch (err) {
        console.error('Error:', err);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const categories = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Other'];
  
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const currentBalance = user ? user.balance : 0;
  
  const targetProgress = (currentBalance / savingsTarget) * 100;
  const isOnTrack = currentBalance >= savingsTarget;
  const difference = Math.abs(currentBalance - savingsTarget);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f5f0e8' }}>
        <div style={{ fontSize: '18px', color: '#a37b47' }}>Loading your experience...</div>
      </div>
    );
  }

  if (user && (user.balance === 0 || user.balance === undefined)) {
    return (
      <div className="container">
        <div className="premium-card" style={{ maxWidth: 500, margin: '80px auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '28px', marginBottom: 12 }}>✨ Welcome, {user.name}!</h2>
          <p style={{ color: '#8b7962', marginBottom: 28 }}>Let's start your savings journey</p>
          {error && <p style={{ color: '#b91c1c', marginBottom: 16 }}>{error}</p>}
          <form onSubmit={handleSetBalance}>
            <input
              className="premium-input"
              type="number"
              placeholder="Enter your current balance (₹)"
              value={newBalance}
              onChange={(e) => setNewBalance(e.target.value)}
              required
              style={{ marginBottom: 20 }}
            />
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              Begin Journey →
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="welcome-header">
        <div>
          <h1>Hello, {user?.name}</h1>
          <p>Track, save, and grow your wealth</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="level-chip">Level {user?.level}</span>
          <button onClick={handleLogout} className="btn-secondary">Sign Out</button>
        </div>
      </div>

      <div className="grid-2">
        {/* Left Column */}
        <div>
          {/* Balance Card */}
          <div className="premium-card" style={{ textAlign: 'center' }}>
            <p className="stat-label">Current Balance</p>
            <div className="amount-large">₹{currentBalance.toLocaleString()}</div>
            <div className="divider"></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <p className="stat-label">Points</p>
                <p className="stat-value" style={{ fontSize: '24px' }}>{user?.points || 0}</p>
              </div>
              <div>
                <p className="stat-label">Total Spent</p>
                <p className="stat-value" style={{ fontSize: '24px', color: '#b91c1c' }}>₹{totalExpenses.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Game Progress Card */}
          <div className="premium-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: '20px', fontWeight: 600 }}>🎯 Savings Goal</h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => checkLevelAndPoints()} className="btn-secondary" style={{ padding: '6px 16px', fontSize: '12px' }}>
                  Check Level
                </button>
                <button onClick={() => setShowTargetSetup(true)} className="btn-secondary" style={{ padding: '6px 16px', fontSize: '12px' }}>
                  Set Goal
                </button>
              </div>
            </div>
            
            {showTargetSetup && (
              <div style={{ marginBottom: 24, padding: 20, background: '#faf7f2', borderRadius: 20 }}>
                <form onSubmit={handleSetTarget}>
                  <label style={{ display: 'block', marginBottom: 10, fontSize: 13, fontWeight: 500, color: '#5c4a32' }}>Your Target Amount:</label>
                  <input
                    className="premium-input"
                    type="number"
                    placeholder="Enter amount (₹)"
                    value={tempTarget}
                    onChange={(e) => setTempTarget(e.target.value)}
                    required
                    style={{ marginBottom: 16 }}
                  />
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Goal</button>
                    <button type="button" onClick={() => setShowTargetSetup(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                  </div>
                </form>
              </div>
            )}
            
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontWeight: 500 }}>Target: ₹{savingsTarget.toLocaleString()}</span>
                <span style={{ fontWeight: 500, color: isOnTrack ? '#4a6741' : '#8b6914' }}>
                  Current: ₹{currentBalance.toLocaleString()}
                </span>
              </div>
              <div className="progress-container">
                <div className="progress-fill" style={{ width: `${Math.min(targetProgress, 100)}%` }}></div>
              </div>
            </div>
            
            <div className={isOnTrack ? 'message-success' : 'message-warning'}>
              {isOnTrack ? (
                <p style={{ margin: 0, fontSize: 14 }}>🎉 Congratulations! You're ₹{difference.toLocaleString()} ahead of your goal!</p>
              ) : (
                <p style={{ margin: 0, fontSize: 14 }}>📈 You're ₹{difference.toLocaleString()} away. Keep going!</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
            <button className="btn-primary" onClick={() => setShowForm(!showForm)} style={{ flex: 1 }}>
              {showForm ? 'Cancel' : '➕ Add Expense'}
            </button>
            <button 
              className="btn-primary" 
              onClick={() => setShowIncomeForm(!showIncomeForm)} 
              style={{ flex: 1, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
            >
              {showIncomeForm ? 'Cancel' : '💰 Add Income'}
            </button>
          </div>

          {/* Add Expense Form */}
          {showForm && (
            <div className="premium-card">
              <h3 style={{ marginBottom: 16 }}>💰 Record Expense</h3>
              <form onSubmit={handleAddExpense}>
                {error && <p style={{ color: '#b91c1c', marginBottom: 16, padding: 12, background: '#fee2e2', borderRadius: 16 }}>{error}</p>}
                <input
                  className="premium-input"
                  type="text"
                  placeholder="What did you buy?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  style={{ marginBottom: 14 }}
                />
                <input
                  className="premium-input"
                  type="number"
                  placeholder="Amount (₹)"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  style={{ marginBottom: 14 }}
                />
                <select
                  className="premium-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ marginBottom: 20 }}
                >
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                  Save Expense
                </button>
              </form>
            </div>
          )}

          {/* Add Income Form */}
          {showIncomeForm && (
            <div className="premium-card">
              <h3 style={{ marginBottom: 16 }}>💰 Add Income</h3>
              <form onSubmit={handleAddIncome}>
                <input
                  className="premium-input"
                  type="number"
                  placeholder="Amount (₹)"
                  value={incomeAmount}
                  onChange={(e) => setIncomeAmount(e.target.value)}
                  required
                  style={{ marginBottom: 14 }}
                />
                <input
                  className="premium-input"
                  type="text"
                  placeholder="Description (e.g., Salary, Gift)"
                  value={incomeDesc}
                  onChange={(e) => setIncomeDesc(e.target.value)}
                  style={{ marginBottom: 20 }}
                />
                <button type="submit" className="btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                  Add Income
                </button>
              </form>
            </div>
          )}
                    {/* Add Income Form */}
          {showIncomeForm && (
            <div className="premium-card">
              {/* ... existing income form code ... */}
            </div>
          )}

          {/* UPCOMING BILLS CARD - ADD THIS */}
          <div className="premium-card">
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: 16 }}>📅 Upcoming Bills</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #e8e0d5' }}>
                <div>
                  <strong style={{ fontSize: '15px' }}>🏦 EMI</strong>
                  <p style={{ fontSize: '12px', color: '#8b7962', marginTop: 2 }}>Due on 5th of every month</p>
                </div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#b91c1c' }}>₹5,000</div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #e8e0d5' }}>
                <div>
                  <strong style={{ fontSize: '15px' }}>⚡ Electricity Bill</strong>
                  <p style={{ fontSize: '12px', color: '#8b7962', marginTop: 2 }}>Due on 15th of every month</p>
                </div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#b91c1c' }}>₹1,500</div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
                <div>
                  <strong style={{ fontSize: '15px' }}>🛒 Groceries</strong>
                  <p style={{ fontSize: '12px', color: '#8b7962', marginTop: 2 }}>Due on 30th of every month</p>
                </div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#b91c1c' }}>₹3,000</div>
              </div>
            </div>
            
            <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid #e8e0d5' }}>
              <p style={{ fontSize: '12px', color: '#a37b47', textAlign: 'center' }}>
                💡 Total monthly bills: ₹9,500
              </p>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Calendar Card - NEW! */}
          <div className="premium-card">
            <ExpenseCalendar 
              expenses={expenses} 
              recurringBills={[
                { name: 'EMI', dueDay: 5, amount: 5000 },
                { name: 'Electricity', dueDay: 15, amount: 1500 },
                { name: 'Groceries', dueDay: 30, amount: 3000 }
              ]} 
            />
          </div>

          {/* Badges Card */}
          <div className="premium-card">
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: 20 }}>🏆 Achievements</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <span className="premium-badge">⭐ First Expense</span>
              <span className="premium-badge">🎯 On Track</span>
              <span className="premium-badge">💪 Saver</span>
              <span className="premium-badge premium-badge-locked">🔒 Level 5</span>
              <span className="premium-badge premium-badge-locked">🔒 Streak Master</span>
            </div>
            <p style={{ marginTop: 16, fontSize: 12, color: '#a37b47' }}>
              Complete more goals to unlock badges →
            </p>
          </div>

          {/* Recent Expenses Card */}
          <div className="premium-card">
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: 20 }}>🕐 Recent Transactions</h3>
            {expenses.length === 0 ? (
              <p style={{ color: '#c8bcab', textAlign: 'center', padding: 30 }}>No expenses recorded yet</p>
            ) : (
              expenses.slice(0, 5).map((expense) => (
                <div key={expense._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #e8e0d5' }}>
                  <div>
                    <strong style={{ fontSize: '14px' }}>{expense.title}</strong>
                    <p style={{ fontSize: 11, color: '#a37b47', marginTop: 4 }}>{expense.category}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ color: '#b91c1c', fontWeight: 500 }}>-₹{expense.amount}</span>
                    <button onClick={() => handleDeleteExpense(expense._id)} className="btn-danger">✕</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;