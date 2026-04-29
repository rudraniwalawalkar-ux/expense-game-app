import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

function ExpenseCalendar({ expenses, recurringBills }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dailyExpenses, setDailyExpenses] = useState([]);

  const hasExpense = (date) => {
    return expenses.some(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.toDateString() === date.toDateString();
    });
  };

  const getExpensesForDate = (date) => {
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.toDateString() === date.toDateString();
    });
  };

  const onDateClick = (date) => {
    setSelectedDate(date);
    setDailyExpenses(getExpensesForDate(date));
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      if (recurringBills.some(bill => bill.dueDay === date.getDate())) {
        return 'recurring-bill-day';
      }
      if (hasExpense(date)) {
        return 'expense-day';
      }
    }
    return null;
  };

  // This shows the bill names on the calendar
  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const day = date.getDate();
      const billsOnDay = recurringBills.filter(bill => bill.dueDay === day);
      if (billsOnDay.length > 0) {
        return (
          <div className="bill-indicator">
            {billsOnDay.map((bill, i) => (
              <div key={i} className="bill-item" title={`${bill.name}: ₹${bill.amount}`}>
                {bill.name.substring(0, 3)}
              </div>
            ))}
          </div>
        );
      }
    }
    return null;
  };

  return (
    <div className="calendar-wrapper">
      <h3 style={{ marginBottom: 16, fontSize: '18px', fontWeight: 600 }}>📅 Calendar</h3>
      
      <Calendar
        onChange={onDateClick}
        value={selectedDate}
        tileClassName={tileClassName}
        tileContent={tileContent}
        locale="en-US"
      />
      
      {dailyExpenses.length > 0 && (
        <div style={{ marginTop: 20, padding: 16, background: '#faf7f2', borderRadius: 16 }}>
          <strong>Expenses on {selectedDate.toLocaleDateString()}:</strong>
          {dailyExpenses.map(expense => (
            <div key={expense._id} style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span>{expense.title}</span>
              <span style={{ color: '#b91c1c' }}>-₹{expense.amount}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ExpenseCalendar;