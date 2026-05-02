import { useEffect, useState } from 'react'
import PlaidLink from './PlaidLink'
import { supabase } from '../lib/supabase'

const CATS_EXP = ['Food & dining','Transport','Housing','Utilities','Healthcare','Entertainment','Shopping','Business','Education','Other']
const CATS_INC = ['Salary','Freelance','Investments','Rental income','Gifts','Other income']
const C_EXP = {'Food & dining':'#185FA5','Transport':'#854F0B','Housing':'#533AB7','Utilities':'#BA7517','Healthcare':'#0F6E56','Entertainment':'#993C1D','Shopping':'#D4537E','Business':'#555','Education':'#3B6D11','Other':'#888'}

export default function Dashboard({ session }) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0,10), description: '', amount: '', category: 'Food & dining', type: 'expense' })
  const [adding, setAdding] = useState(false)

  useEffect(() => { fetchTransactions() }, [])

  async function fetchTransactions() {
    setLoading(true)
    const { data } = await supabase.from('transactions').select('*').order('date', { ascending: false })
    setTransactions(data || [])
    setLoading(false)
  }

  async function addTransaction() {
    if (!form.date || !form.description || !form.amount) return
    setAdding(true)
    const amount = form.type === 'expense' ? -Math.abs(parseFloat(form.amount)) : Math.abs(parseFloat(form.amount))
    await supabase.from('transactions').insert([{ ...form, amount, user_id: session.user.id }])
    setForm({ date: new Date().toISOString().slice(0,10), description: '', amount: '', category: 'Food & dining', type: 'expense' })
    await fetchTransactions()
    setAdding(false)
  }

  async function deleteTransaction(id) {
    await supabase.from('transactions').delete().eq('id', id)
    await fetchTransactions()
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  const fmt = n => '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const totalInc = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExp = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0)
  const net = totalInc - totalExp

  const s = { // styles
    app: { fontFamily: '-apple-system,BlinkMacSystemFont,sans-serif', background: '#f7f7f5', minHeight: '100vh', color: '#1a1a1a' },
    nav: { background: '#fff', borderBottom: '0.5px solid rgba(0,0,0,0.08)', padding: '0 24px', display: 'flex', alignItems: 'center', gap: 4, height: 52 },
    logo: { fontSize: 15, fontWeight: 700, marginRight: 'auto' },
    tab: active => ({ padding: '6px 14px', fontSize: 13, fontWeight: 500, border: '0.5px solid ' + (active ? 'rgba(0,0,0,0.12)' : 'transparent'), borderRadius: 8, background: active ? '#f7f7f5' : 'none', color: active ? '#1a1a1a' : '#888', cursor: 'pointer' }),
    content: { padding: 20, maxWidth: 720, margin: '0 auto' },
    kpiRow: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 16 },
    kpi: { background: '#fff', border: '0.5px solid rgba(0,0,0,0.08)', borderRadius: 12, padding: '14px 16px' },
    kpiLabel: { fontSize: 10, color: '#aaa', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 6 },
    kpiVal: (c) => ({ fontSize: 22, fontWeight: 700, color: c || '#1a1a1a' }),
    card: { background: '#fff', border: '0.5px solid rgba(0,0,0,0.08)', borderRadius: 12, padding: '16px 18px', marginBottom: 12 },
    cardTitle: { fontSize: 13, fontWeight: 600, marginBottom: 14 },
    txn: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '0.5px solid rgba(0,0,0,0.06)' },
    input: { height: 36, border: '0.5px solid rgba(0,0,0,0.15)', borderRadius: 8, padding: '0 10px', fontSize: 13, width: '100%', boxSizing: 'border-box', background: '#fff' },
    btn: { height: 36, background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: '0 18px', whiteSpace: 'nowrap' },
    delBtn: { fontSize: 11, padding: '3px 8px', borderRadius: 6, border: '0.5px solid rgba(0,0,0,0.12)', background: 'none', color: '#aaa', cursor: 'pointer' },
  }

  return (
    <div style={s.app}>
      <div style={s.nav}>
        <div style={s.logo}>Ledger</div>
        <button style={s.tab(tab==='overview')} onClick={() => setTab('overview')}>Overview</button>
        <button style={s.tab(tab==='transactions')} onClick={() => setTab('transactions')}>Transactions</button>
        <button style={s.tab(tab==='tax')} onClick={() => setTab('tax')}>Tax report</button>
        <button onClick={signOut} style={{ marginLeft: 8, fontSize: 12, color: '#aaa', background: 'none', border: 'none', cursor: 'pointer' }}>Sign out</button>
      </div>

      <div style={s.content}>
        {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>Loading...</div> : <>

          {/* OVERVIEW */}
          {tab === 'overview' && <>
  <PlaidLink session={session} onSuccess={fetchTransactions} />
            <div style={s.kpiRow}>
              <div style={s.kpi}><div style={s.kpiLabel}>Total income</div><div style={s.kpiVal('#3B6D11')}>{fmt(totalInc)}</div></div>
              <div style={s.kpi}><div style={s.kpiLabel}>Total expenses</div><div style={s.kpiVal('#A32D2D')}>{fmt(totalExp)}</div></div>
              <div style={s.kpi}><div style={s.kpiLabel}>Net savings</div><div style={s.kpiVal(net>=0?'#3B6D11':'#A32D2D')}>{fmt(net)}</div></div>
            </div>
            <div style={s.card}>
              <div style={s.cardTitle}>Recent transactions</div>
              {transactions.slice(0,8).map(t => (
                <div key={t.id} style={s.txn}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: C_EXP[t.category] || '#3B6D11', flexShrink: 0 }}></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.description}</div>
                    <div style={{ fontSize: 11, color: '#aaa' }}>{t.category} · {t.date}</div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: t.type === 'income' ? '#3B6D11' : '#A32D2D' }}>
                    {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                  </div>
                </div>
              ))}
              {transactions.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: '#aaa', fontSize: 13 }}>No transactions yet. Add one in the Transactions tab.</div>}
            </div>
          </>}

          {/* TRANSACTIONS */}
          {tab === 'transactions' && <>
            <div style={s.card}>
              <div style={s.cardTitle}>Add transaction</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div><label style={{ fontSize: 11, color: '#aaa', display: 'block', marginBottom: 3 }}>DATE</label>
                  <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} style={s.input} /></div>
                <div><label style={{ fontSize: 11, color: '#aaa', display: 'block', marginBottom: 3 }}>TYPE</label>
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value, category: e.target.value==='expense'?'Food & dining':'Salary'})} style={s.input}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select></div>
              </div>
              <div style={{ marginBottom: 8 }}><label style={{ fontSize: 11, color: '#aaa', display: 'block', marginBottom: 3 }}>DESCRIPTION</label>
                <input type="text" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="What was this?" style={s.input} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                <div><label style={{ fontSize: 11, color: '#aaa', display: 'block', marginBottom: 3 }}>AMOUNT ($)</label>
                  <input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="0.00" style={s.input} /></div>
                <div><label style={{ fontSize: 11, color: '#aaa', display: 'block', marginBottom: 3 }}>CATEGORY</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} style={s.input}>
                    {(form.type === 'expense' ? CATS_EXP : CATS_INC).map(c => <option key={c}>{c}</option>)}
                  </select></div>
              </div>
              <button onClick={addTransaction} disabled={adding} style={s.btn}>{adding ? 'Adding...' : 'Add transaction'}</button>
            </div>

            <div style={s.card}>
              <div style={s.cardTitle}>All transactions ({transactions.length})</div>
              {transactions.map(t => (
                <div key={t.id} style={{...s.txn}}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: C_EXP[t.category] || '#3B6D11', flexShrink: 0 }}></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.description}</div>
                    <div style={{ fontSize: 11, color: '#aaa' }}>{t.category} · {t.date}</div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: t.type === 'income' ? '#3B6D11' : '#A32D2D', marginRight: 10 }}>
                    {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                  </div>
                  <button style={s.delBtn} onClick={() => deleteTransaction(t.id)}>✕</button>
                </div>
              ))}
              {transactions.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: '#aaa', fontSize: 13 }}>No transactions yet.</div>}
            </div>
          </>}

          {/* TAX REPORT */}
          {tab === 'tax' && <>
            <div style={{ ...s.card, background: net>=0?'#eaf3de':'#fcebeb', border: '0.5px solid ' + (net>=0?'#c0dd97':'#f7c1c1'), display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: net>=0?'#3B6D11':'#A32D2D' }}>Net position (income − expenses)</span>
              <span style={{ fontSize: 20, fontWeight: 700, color: net>=0?'#3B6D11':'#A32D2D' }}>{net>=0?'+':''}{fmt(net)}</span>
            </div>
            <div style={s.kpiRow}>
              <div style={s.kpi}><div style={s.kpiLabel}>Total income</div><div style={s.kpiVal('#3B6D11')}>{fmt(totalInc)}</div><div style={{fontSize:11,color:'#aaa',marginTop:3}}>{transactions.filter(t=>t.type==='income').length} transactions</div></div>
              <div style={s.kpi}><div style={s.kpiLabel}>Total expenses</div><div style={s.kpiVal('#A32D2D')}>{fmt(totalExp)}</div><div style={{fontSize:11,color:'#aaa',marginTop:3}}>{transactions.filter(t=>t.type==='expense').length} transactions</div></div>
              <div style={s.kpi}><div style={s.kpiLabel}>Savings rate</div><div style={s.kpiVal()}>{totalInc>0?((net/totalInc)*100).toFixed(1):0}%</div></div>
            </div>

            {/* Income sheet */}
            <div style={s.card}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                <div style={s.cardTitle}>Income sheet</div>
                <span style={{ fontSize:10,fontWeight:600,padding:'2px 8px',borderRadius:20,background:'#eaf3de',color:'#3B6D11' }}>INCOME</span>
              </div>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                <thead><tr>{['Source','Transactions','Total','%'].map(h=><th key={h} style={{textAlign:h==='Source'?'left':'right',fontSize:10,color:'#aaa',textTransform:'uppercase',letterSpacing:'.4px',paddingBottom:8,borderBottom:'0.5px solid rgba(0,0,0,0.08)'}}>{h}</th>)}</tr></thead>
                <tbody>{CATS_INC.map(cat => {
                  const catTxns = transactions.filter(t=>t.type==='income'&&t.category===cat)
                  if(!catTxns.length) return null
                  const total = catTxns.reduce((s,t)=>s+t.amount,0)
                  return <tr key={cat}><td style={{padding:'8px 0',borderBottom:'0.5px solid rgba(0,0,0,0.05)',color:'#1a1a1a'}}>{cat}</td><td style={{textAlign:'right',color:'#aaa',borderBottom:'0.5px solid rgba(0,0,0,0.05)'}}>{catTxns.length}</td><td style={{textAlign:'right',color:'#3B6D11',fontWeight:600,borderBottom:'0.5px solid rgba(0,0,0,0.05)'}}>{fmt(total)}</td><td style={{textAlign:'right',color:'#aaa',borderBottom:'0.5px solid rgba(0,0,0,0.05)'}}>{totalInc>0?((total/totalInc)*100).toFixed(0):0}%</td></tr>
                })}</tbody>
                <tfoot><tr><td style={{fontWeight:700,paddingTop:10}}>Total</td><td style={{textAlign:'right',fontWeight:700,paddingTop:10}}>{transactions.filter(t=>t.type==='income').length}</td><td style={{textAlign:'right',fontWeight:700,paddingTop:10,color:'#3B6D11'}}>{fmt(totalInc)}</td><td style={{textAlign:'right',fontWeight:700,paddingTop:10}}>100%</td></tr></tfoot>
              </table>
            </div>

            {/* Expense sheet */}
            <div style={s.card}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                <div style={s.cardTitle}>Expense sheet</div>
                <span style={{ fontSize:10,fontWeight:600,padding:'2px 8px',borderRadius:20,background:'#fcebeb',color:'#A32D2D' }}>EXPENSES</span>
              </div>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                <thead><tr>{['Category','Transactions','Total','%'].map(h=><th key={h} style={{textAlign:h==='Category'?'left':'right',fontSize:10,color:'#aaa',textTransform:'uppercase',letterSpacing:'.4px',paddingBottom:8,borderBottom:'0.5px solid rgba(0,0,0,0.08)'}}>{h}</th>)}</tr></thead>
                <tbody>{CATS_EXP.map(cat => {
                  const catTxns = transactions.filter(t=>t.type==='expense'&&t.category===cat)
                  if(!catTxns.length) return null
                  const total = catTxns.reduce((s,t)=>s+Math.abs(t.amount),0)
                  return <tr key={cat}><td style={{padding:'8px 0',borderBottom:'0.5px solid rgba(0,0,0,0.05)',color:'#1a1a1a'}}>{cat}</td><td style={{textAlign:'right',color:'#aaa',borderBottom:'0.5px solid rgba(0,0,0,0.05)'}}>{catTxns.length}</td><td style={{textAlign:'right',color:'#A32D2D',fontWeight:600,borderBottom:'0.5px solid rgba(0,0,0,0.05)'}}>{fmt(total)}</td><td style={{textAlign:'right',color:'#aaa',borderBottom:'0.5px solid rgba(0,0,0,0.05)'}}>{totalExp>0?((total/totalExp)*100).toFixed(0):0}%</td></tr>
                })}</tbody>
                <tfoot><tr><td style={{fontWeight:700,paddingTop:10}}>Total</td><td style={{textAlign:'right',fontWeight:700,paddingTop:10}}>{transactions.filter(t=>t.type==='expense').length}</td><td style={{textAlign:'right',fontWeight:700,paddingTop:10,color:'#A32D2D'}}>{fmt(totalExp)}</td><td style={{textAlign:'right',fontWeight:700,paddingTop:10}}>100%</td></tr></tfoot>
              </table>
            </div>
          </>}
        </>}
      </div>
    </div>
  )
}