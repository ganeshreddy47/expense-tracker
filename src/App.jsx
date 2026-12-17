import { useEffect, useMemo, useState } from 'react'
import {
  Wallet, Plus, LayoutDashboard, Tags, Download, Trash2, Pencil,
  TrendingUp, TrendingDown, CalendarDays, X, Receipt, Menu
} from 'lucide-react'
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'

const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food', color: '#6D8FE8' },
  { id: 'transport', name: 'Transport', color: '#36A6A0' },
  { id: 'bills', name: 'Bills', color: '#E6A34A' },
  { id: 'shopping', name: 'Shopping', color: '#A184D6' },
  { id: 'entertainment', name: 'Entertainment', color: '#E47D91' },
  { id: 'other', name: 'Other', color: '#8292A8' },
]
const money = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(value || 0)
const today = () => new Date().toISOString().slice(0, 10)
const monthKey = date => date.slice(0, 7)
const readStore = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

export default function App() {
  const [expenses, setExpenses] = useState(() => readStore('spendwise-expenses', []))
  const [categories, setCategories] = useState(() => readStore('spendwise-categories', DEFAULT_CATEGORIES))
  const [activeTab, setActiveTab] = useState('dashboard')
  const [showForm, setShowForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [categoryName, setCategoryName] = useState('')
  const [categoryColor, setCategoryColor] = useState('#6D8FE8')
  const [form, setForm] = useState({ amount: '', category: 'food', date: today(), note: '' })
  const [filterMonth, setFilterMonth] = useState(monthKey(today()))
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => localStorage.setItem('spendwise-expenses', JSON.stringify(expenses)), [expenses])
  useEffect(() => localStorage.setItem('spendwise-categories', JSON.stringify(categories)), [categories])

  const currentMonthExpenses = useMemo(
    () => expenses.filter(item => monthKey(item.date) === filterMonth), [expenses, filterMonth]
  )
  const total = currentMonthExpenses.reduce((sum, item) => sum + Number(item.amount), 0)
  const previousDate = new Date(`${filterMonth}-01T00:00:00`)
  previousDate.setMonth(previousDate.getMonth() - 1)
  const previousKey = monthKey(previousDate.toISOString().slice(0, 10))
  const previousTotal = expenses.filter(item => monthKey(item.date) === previousKey)
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const change = previousTotal ? ((total - previousTotal) / previousTotal) * 100 : null

  const categoryData = categories.map(category => ({
    name: category.name,
    value: currentMonthExpenses.filter(item => item.category === category.id)
      .reduce((sum, item) => sum + Number(item.amount), 0),
    color: category.color,
  })).filter(item => item.value > 0)

  const trendData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (5 - index))
    const key = monthKey(date.toISOString().slice(0, 10))
    return {
      month: date.toLocaleDateString('en-IN', { month: 'short' }),
      amount: expenses.filter(item => monthKey(item.date) === key)
        .reduce((sum, item) => sum + Number(item.amount), 0),
    }
  })

  const sortedExpenses = [...currentMonthExpenses].sort((a, b) => b.date.localeCompare(a.date))
  const categoryFor = id => categories.find(category => category.id === id)

  function addExpense(event) {
    event.preventDefault()
    if (!Number(form.amount) || Number(form.amount) <= 0 || !form.category || !form.date) {
      alert('Please enter an amount greater than zero, choose a category and select a date.')
      return
    }
    if (form.note.length > 120) return alert('Note must be 120 characters or fewer.')
    setExpenses(prev => [{ ...form, id: crypto.randomUUID(), amount: Number(form.amount) }, ...prev])
    setForm({ amount: '', category: categories[0]?.id || '', date: today(), note: '' })
    setShowForm(false)
  }

  function deleteExpense(id) {
    if (window.confirm('Delete this expense?')) setExpenses(prev => prev.filter(item => item.id !== id))
  }

  function saveCategory(event) {
    event.preventDefault()
    const name = categoryName.trim()
    if (!name) return
    if (editingCategory) {
      setCategories(prev => prev.map(item => item.id === editingCategory
        ? { ...item, name, color: categoryColor } : item))
    } else {
      if (categories.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        return alert('That category already exists.')
      }
      setCategories(prev => [...prev, { id: crypto.randomUUID(), name, color: categoryColor }])
    }
    setCategoryName('')
    setEditingCategory(null)
    setCategoryColor('#6D8FE8')
  }

  function removeCategory(id) {
    if (expenses.some(item => item.category === id)) {
      alert('This category is being used by an expense. Reassign or delete those expenses first.')
      return
    }
    if (window.confirm('Delete this category?')) setCategories(prev => prev.filter(item => item.id !== id))
  }

  function exportCSV() {
    const rows = [
      ['Date', 'Category', 'Amount (INR)', 'Note'],
      ...expenses.map(item => [
        item.date, categoryFor(item.category)?.name || 'Unknown', item.amount,
        `"${String(item.note || '').replaceAll('"', '""')}"`
      ])
    ]
    const csv = rows.map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'expense-tracker.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const monthLabel = new Date(`${filterMonth}-01T00:00:00`).toLocaleDateString('en-IN', {
    month: 'long', year: 'numeric'
  })

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div className="brand"><span className="brand-icon"><Wallet size={22} /></span><span>SpendWise<small>EXPENSE TRACKER</small></span></div>
        <div className="nav-label">WORKSPACE</div>
        <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => { setActiveTab('dashboard'); setMobileMenu(false) }}><LayoutDashboard size={18}/> Dashboard</button>
        <button className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => { setActiveTab('categories'); setMobileMenu(false) }}><Tags size={18}/> Categories</button>
        <div className="sidebar-bottom"><div className="tip-card"><span className="tip-dot"/> Your money, clearly tracked.<p>Record expenses and understand your monthly spending.</p></div><span className="version">AI-ASSISTED LAB PROJECT · PROGRAM 05</span></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-toggle icon-button" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={20}/></button>
          <div><div className="eyebrow">PERSONAL FINANCE</div><h1>{activeTab === 'dashboard' ? 'Dashboard' : 'Category manager'}</h1></div>
          <button className="primary-button" onClick={() => setShowForm(true)}><Plus size={18}/> Add expense</button>
        </header>

        {activeTab === 'dashboard' ? <>
          <section className="welcome-row">
            <div><h2>Your spending at a glance</h2><p>Keep track of where your money goes.</p></div>
            <label className="month-picker"><CalendarDays size={17}/><input type="month" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}/></label>
          </section>

          <section className="stats-grid">
            <article className="stat-card featured"><div className="stat-top"><span>Total spent</span><span className="stat-icon"><Wallet size={19}/></span></div><strong>{money(total)}</strong><small>{monthLabel}</small></article>
            <article className="stat-card"><div className="stat-top"><span>Transactions</span><span className="stat-icon pale"><Receipt size={19}/></span></div><strong>{currentMonthExpenses.length}</strong><small>Expenses recorded this month</small></article>
            <article className="stat-card"><div className="stat-top"><span>Previous month</span><span className="stat-icon pale"><CalendarDays size={19}/></span></div><strong>{money(previousTotal)}</strong><small>{previousDate.toLocaleDateString('en-IN', { month: 'long' })}</small></article>
            <article className="stat-card"><div className="stat-top"><span>Monthly change</span><span className="stat-icon pale">{change === null ? <TrendingUp size={19}/> : change >= 0 ? <TrendingUp size={19}/> : <TrendingDown size={19}/>}</span></div><strong>{change === null ? '—' : `${change > 0 ? '+' : ''}${change.toFixed(1)}%`}</strong><small>Compared with previous month</small></article>
          </section>

          <section className="charts-grid">
            <article className="panel"><div className="panel-heading"><div><h3>Category breakdown</h3><p>How your spending is distributed</p></div><span className="panel-badge">BY CATEGORY</span></div>
              {categoryData.length ? <div className="donut-layout"><div className="donut-wrap"><ResponsiveContainer width="100%" height={220}><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={3}><Cell key="empty" fill="#ddd"/>{categoryData.map(entry => <Cell key={entry.name} fill={entry.color}/>)}</Pie><Tooltip formatter={value => money(value)}/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{money(total)}</strong><span>TOTAL</span></div></div><div className="legend">{categoryData.map(item => <div className="legend-row" key={item.name}><span><i style={{ background: item.color }}/>{item.name}</span><b>{money(item.value)}</b></div>)}</div></div> : <EmptyChart text="Add expenses to see your category breakdown."/>}
            </article>
            <article className="panel"><div className="panel-heading"><div><h3>Monthly trend</h3><p>Your spending over the last 6 months</p></div><span className="panel-badge">6 MONTHS</span></div>
              <div className="bar-chart"><ResponsiveContainer width="100%" height={250}><BarChart data={trendData} margin={{ top: 12, right: 4, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8490a3', fontSize: 12 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8490a3', fontSize: 11 }} tickFormatter={v => v >= 1000 ? `${v/1000}k` : v}/><Tooltip formatter={value => money(value)}/><Bar dataKey="amount" fill="#526FD0" radius={[7,7,0,0]} maxBarSize={38}/></BarChart></ResponsiveContainer></div>
            </article>
          </section>

          <section className="panel transactions-panel"><div className="panel-heading"><div><h3>Recent transactions</h3><p>{monthLabel} · newest first</p></div><button className="text-button" onClick={exportCSV}><Download size={16}/> Export CSV</button></div>
            {sortedExpenses.length ? <div className="table-wrap"><table><thead><tr><th>DATE</th><th>DESCRIPTION</th><th>CATEGORY</th><th>AMOUNT</th><th></th></tr></thead><tbody>{sortedExpenses.map(item => { const cat = categoryFor(item.category); return <tr key={item.id}><td>{new Date(`${item.date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td><td className="description-cell">{item.note || '—'}</td><td><span className="category-pill"><i style={{ background: cat?.color || '#8292A8' }}/>{cat?.name || 'Unknown'}</span></td><td className="amount-cell">{money(item.amount)}</td><td><button className="delete-button" aria-label="Delete expense" onClick={() => deleteExpense(item.id)}><Trash2 size={16}/></button></td></tr>})}</tbody></table></div> : <EmptyChart text="No expenses for this month yet. Add your first expense to get started."/>}
          </section>
        </> : <section className="panel category-page"><div className="panel-heading"><div><h3>Manage categories</h3><p>Create, rename or recolour your expense categories.</p></div></div>
          <form className="category-form" onSubmit={saveCategory}><label>Category name<input value={categoryName} onChange={e => setCategoryName(e.target.value)} placeholder="e.g. Education" maxLength="30" required/></label><label>Colour<input className="color-input" type="color" value={categoryColor} onChange={e => setCategoryColor(e.target.value)}/></label><button className="primary-button" type="submit">{editingCategory ? 'Save changes' : 'Add category'}</button>{editingCategory && <button className="secondary-button" type="button" onClick={() => {setEditingCategory(null);setCategoryName('')}}>Cancel</button>}</form>
          <div className="category-grid">{categories.map(category => <div className="category-card" key={category.id}><span className="category-swatch" style={{background: category.color}}/><div className="category-info"><strong>{category.name}</strong><small>{expenses.filter(item => item.category === category.id).length} expenses</small></div><button className="icon-button" aria-label={`Edit ${category.name}`} onClick={() => {setEditingCategory(category.id);setCategoryName(category.name);setCategoryColor(category.color)}}><Pencil size={16}/></button><button className="icon-button danger" aria-label={`Delete ${category.name}`} onClick={() => removeCategory(category.id)}><Trash2 size={16}/></button></div>)}</div>
        </section>}
        <footer>SpendWise <span>·</span> AI-Assisted Expense Tracker <span>·</span> Data is saved in this browser.</footer>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) setShowForm(false)}}><section className="modal"><div className="modal-heading"><div><span className="eyebrow">NEW TRANSACTION</span><h2>Add an expense</h2></div><button className="icon-button" onClick={() => setShowForm(false)}><X size={20}/></button></div><form onSubmit={addExpense} className="expense-form"><label>Amount (₹)<input type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={e => setForm({...form, amount:e.target.value})} required/></label><label>Category<select value={form.category} onChange={e => setForm({...form, category:e.target.value})} required>{categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label>Date<input type="date" value={form.date} onChange={e => setForm({...form, date:e.target.value})} required/></label><label>Note <span className="optional">(optional · max 120 characters)</span><textarea rows="3" maxLength="120" placeholder="What was this expense for?" value={form.note} onChange={e => setForm({...form, note:e.target.value})}/></label><div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="primary-button"><Plus size={17}/> Save expense</button></div></form></section></div>}
    </div>
  )
}

function EmptyChart({ text }) {
  return <div className="empty-state"><span><Receipt size={23}/></span><p>{text}</p></div>
}
