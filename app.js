// Almacenamiento clave
const STORAGE_KEY = 'budget_transactions_v1'

// Elementos
const form = document.getElementById('transaction-form')
const memberEl = document.getElementById('member')
const descEl = document.getElementById('description')
const amountEl = document.getElementById('amount')
const dateEl = document.getElementById('date')
const categoryEl = document.getElementById('category')
const tableBody = document.querySelector('#transactions-table tbody')
const totalIncomeEl = document.getElementById('total-income')
const totalExpensesEl = document.getElementById('total-expenses')
const balanceEl = document.getElementById('balance')
const filterMember = document.getElementById('filter-member')
const filterFrom = document.getElementById('filter-from')
const filterTo = document.getElementById('filter-to')
const filterBtn = document.getElementById('filter-btn')
const clearFilterBtn = document.getElementById('clear-filter')
const exportBtn = document.getElementById('export-csv')
const closeBtn = document.getElementById('close-btn')
const importFile = document.getElementById('import-file')

let transactions = []

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    transactions = raw ? JSON.parse(raw) : []
  } catch (e) {
    console.error('Error leyendo storage', e)
    transactions = []
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
}

function formatCurrency(n) {
  return Number(n).toLocaleString('es-ES', {style:'currency', currency:'EUR'})
}

function render(filtered = null) {
  const list = filtered || transactions.slice().sort((a,b)=> new Date(b.date)-new Date(a.date))
  tableBody.innerHTML = ''
  let income = 0, expenses = 0

  list.forEach((t, idx) => {
    const tr = document.createElement('tr')
    tr.innerHTML = `<td>${t.date}</td><td>${escapeHtml(t.member||'')}</td><td>${escapeHtml(t.description)}</td><td>${escapeHtml(t.category||'')}</td><td>${formatCurrency(t.amount)}</td><td><button class="btn-delete" data-i="${t.id}">Eliminar</button></td>`
    tableBody.appendChild(tr)

    if (t.amount >= 0) income += Number(t.amount)
    else expenses += Number(t.amount)
  })

  totalIncomeEl.textContent = formatCurrency(income)
  totalExpensesEl.textContent = formatCurrency(expenses)
  balanceEl.textContent = formatCurrency(income + expenses)

  // attach delete handlers
  document.querySelectorAll('.btn-delete').forEach(b => b.addEventListener('click', e => {
    const id = e.currentTarget.getAttribute('data-i')
    removeTransaction(id)
  }))
}

function escapeHtml(str){
  if(!str) return ''
  return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
}

function addTransaction({member, description, amount, date, category}){
  const t = {id: cryptoRandomId(), member, description, amount: Number(amount), date, category}
  transactions.push(t)
  save()
  render()
}

function removeTransaction(id){
  transactions = transactions.filter(t => t.id !== id)
  save()
  render()
}

function cryptoRandomId(){
  return 't_' + Math.random().toString(36).slice(2,9)
}

form.addEventListener('submit', e => {
  e.preventDefault()
  const member = memberEl.value.trim()
  const desc = descEl.value.trim()
  const amount = parseFloat(amountEl.value)
  const date = dateEl.value
  const category = categoryEl.value
  if (!member || !desc || isNaN(amount) || !date) return alert('Rellena miembro, descripción, cantidad y fecha')
  addTransaction({member, description: desc, amount, date, category})
  form.reset()
})

filterBtn.addEventListener('click', () => {
  const member = filterMember.value.trim().toLowerCase()
  const from = filterFrom.value
  const to = filterTo.value
  const filtered = transactions.filter(t => {
    if (member && !String(t.member||'').toLowerCase().includes(member)) return false
    if (from && new Date(t.date) < new Date(from)) return false
    if (to && new Date(t.date) > new Date(to)) return false
    return true
  })
  render(filtered)
})

clearFilterBtn.addEventListener('click', () => {filterMember.value=''; filterFrom.value=''; filterTo.value=''; render()})

exportBtn.addEventListener('click', () => {
  const csv = toCSV(transactions)
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'transactions.csv'
  a.click()
  URL.revokeObjectURL(url)
})

closeBtn.addEventListener('click', () => {
  window.open('', '_self')
  window.close()
  setTimeout(() => {
    alert('Si la ventana no se cierra automáticamente, cierra la pestaña manualmente.')
  }, 200)
})

function toCSV(list){
  const rows = [['id','date','member','description','category','amount']]
  list.forEach(t => rows.push([t.id,t.date,`"${String(t.member||'').replace(/"/g,'""') }"`,`"${String(t.description).replace(/"/g,'""') }"`,t.category || '', t.amount]))
  return rows.map(r => r.join(',')).join('\n')
}

importFile.addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0]
  if (!f) return
  const reader = new FileReader()
  reader.onload = evt => {
    try {
      const text = evt.target.result
      const imported = parseCSV(text)
      // simple merge, avoid duplicates by id
      const existingIds = new Set(transactions.map(t=>t.id))
      imported.forEach(t=>{ if(!existingIds.has(t.id)) transactions.push(t) })
      save(); render()
      importFile.value = ''
    } catch (err){ alert('Error importando CSV: '+err.message) }
  }
  reader.readAsText(f,'utf-8')
})

function parseCSV(text){
  const lines = text.split(/\r?\n/).filter(Boolean)
  if (lines.length === 0) return []
  const headers = lines[0].split(',').map(h=>h.trim())
  const list = []
  for (let i=1;i<lines.length;i++){
    const cols = splitCSVLine(lines[i])
    if (cols.length < 6) continue
    const obj = {id:cols[0], date:cols[1], member:cols[2].replace(/^"|"$/g,''), description:cols[3].replace(/^"|"$/g,''), category:cols[4]||'', amount: Number(cols[5])}
    list.push(obj)
  }
  return list
}

function splitCSVLine(line){
  const res=[]
  let cur=''; let inQuotes=false
  for(let i=0;i<line.length;i++){
    const ch=line[i]
    if (ch==='"') { inQuotes=!inQuotes; cur+=ch; continue }
    if (ch===',' && !inQuotes){ res.push(cur.replace(/^"|"$/g,'')); cur=''; continue }
    cur+=ch
  }
  if (cur!=='') res.push(cur.replace(/^"|"$/g,''))
  return res
}

// Init
load(); render()
