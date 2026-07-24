import { useMemo, useState } from 'react'

const tripDays = [
  {
    id: 'jul24', date: 'Fri, Jul 24', short: '24', label: 'Day 1',
    from: 'Tooele, UT', to: 'Brighton, CO', miles: 540, drive: '8 hr 20 min',
    hotel: 'Fairfield Inn & Suites Denver Northeast/Brighton',
    stops: ['Leave home', 'Bear River State Park stretch', 'Lunch in Rawlins', 'Lincoln Monument photo', 'Check in at Fairfield', 'Pool & easy dinner'],
    map: 'https://www.google.com/maps/dir/?api=1&origin=Tooele%2C+UT&destination=Fairfield+Inn+%26+Suites+Denver+Northeast%2FBrighton&travelmode=driving',
  },
  {
    id: 'jul25', date: 'Sat, Jul 25', short: '25', label: 'Day 2',
    from: 'Brighton, CO', to: 'Salina, KS', miles: 430, drive: '6 hr 15 min',
    hotel: 'Courtyard by Marriott Salina',
    stops: ['Hotel breakfast', 'World’s Largest Easel', 'Buffalo Bill sculpture', 'Lunch & fuel', 'Check in at Courtyard', 'Family dinner'],
    map: 'https://www.google.com/maps/dir/?api=1&origin=Brighton%2C+CO&destination=Courtyard+by+Marriott+Salina%2C+KS&travelmode=driving',
  },
  {
    id: 'jul26', date: 'Sun, Jul 26', short: '26', label: 'Day 3',
    from: 'Salina, KS', to: 'Earth City, MO', miles: 285, drive: '4 hr 15 min',
    hotel: 'SpringHill Suites St. Louis Airport/Earth City',
    stops: ['Hotel breakfast', 'Kansas City lunch', 'Union Station stop', 'Check in at SpringHill Suites', 'Walk Historic St. Charles'],
    map: 'https://www.google.com/maps/dir/?api=1&origin=Salina%2C+KS&destination=SpringHill+Suites+St.+Louis+Airport%2FEarth+City&travelmode=driving',
  },
  {
    id: 'jul27', date: 'Mon, Jul 27', short: '27', label: 'Day 4',
    from: 'Earth City, MO', to: 'Chattanooga, TN', miles: 490, drive: '7 hr 20 min',
    hotel: 'SpringHill Suites Chattanooga Downtown/Cameron Harbor',
    stops: ['Early breakfast', 'Superman Square photo', 'Paducah riverfront lunch', 'Fuel before Nashville', 'Check in at Cameron Harbor', 'Riverfront sunset walk'],
    map: 'https://www.google.com/maps/dir/?api=1&origin=Earth+City%2C+MO&destination=SpringHill+Suites+Chattanooga+Downtown%2FCameron+Harbor&travelmode=driving',
  },
  {
    id: 'chatt', date: 'Jul 28 – Aug 1', short: '28', label: 'Explore',
    from: 'Chattanooga', to: 'Family adventures', miles: 0, drive: 'Five fun days',
    hotel: 'SpringHill Suites Chattanooga Downtown/Cameron Harbor',
    stops: ['Tennessee Aquarium & Coolidge Park', 'Tennessee Valley Railroad Museum', 'Raccoon Mountain Caverns', 'Signal Mountain picnic', 'Neighborhood day & family favorite'],
    map: 'https://www.google.com/maps/search/?api=1&query=Chattanooga%2C+TN+family+attractions',
  },
  {
    id: 'aug2', date: 'Sun, Aug 2', short: '2', label: 'Return 1',
    from: 'Chattanooga, TN', to: 'Ogallala, NE', miles: 1200, drive: '17+ hr',
    hotel: 'Super 8 by Wyndham Ogallala',
    warning: 'Very long day — switch drivers, stop often, and prioritize safety.',
    stops: ['Leave before sunrise', 'Breakfast & fuel', 'Lunch and movement break', 'Afternoon fuel stop', 'Dinner break', 'Check in at Super 8'],
    map: 'https://www.google.com/maps/dir/?api=1&origin=Chattanooga%2C+TN&destination=Super+8+by+Wyndham+Ogallala&travelmode=driving',
  },
  {
    id: 'aug3', date: 'Mon, Aug 3', short: '3', label: 'Return 2',
    from: 'Ogallala, NE', to: 'Tooele, UT', miles: 575, drive: '8 hr 15 min',
    hotel: 'Home sweet home',
    stops: ['Hotel breakfast', 'Cheyenne Depot Plaza', 'Lunch & fuel', 'Bear River State Park stretch', 'Arrive home', 'Unload essentials'],
    map: 'https://www.google.com/maps/dir/?api=1&origin=Ogallala%2C+NE&destination=Tooele%2C+UT&travelmode=driving',
  },
]

const spyItems = ['Green truck', 'Horse', 'Train', 'Water tower', 'State line', 'Windmill', 'Red barn', 'Funny sign', 'Camper', 'Motorcycle', 'Bridge', 'American flag']
const navItems = [
  ['home', '⌂', 'Home'], ['trip', '⌖', 'Trip'], ['play', '✦', 'Play'], ['budget', '$', 'Budget'],
]

function readSaved(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

function App() {
  const [tab, setTab] = useState('home')
  const [selectedDay, setSelectedDay] = useState(0)
  const [checked, setChecked] = useState(() => readSaved('wilson-checks', {}))
  const [spy, setSpy] = useState(() => readSaved('wilson-spy', []))
  const [expenses, setExpenses] = useState(() => readSaved('wilson-expenses', []))
  const [budget, setBudget] = useState(() => readSaved('wilson-budget', 4000))

  const allTasks = tripDays.flatMap((day) => day.stops.map((_, index) => `${day.id}-${index}`))
  const doneCount = allTasks.filter((id) => checked[id]).length
  const progress = Math.round((doneCount / allTasks.length) * 100)
  const points = doneCount * 50 + spy.length * 25
  const spent = expenses.reduce((sum, item) => sum + Number(item.amount), 0)
  const today = tripDays[selectedDay]

  const updateChecked = (key) => {
    const next = { ...checked, [key]: !checked[key] }
    setChecked(next); localStorage.setItem('wilson-checks', JSON.stringify(next))
  }
  const toggleSpy = (item) => {
    const next = spy.includes(item) ? spy.filter((x) => x !== item) : [...spy, item]
    setSpy(next); localStorage.setItem('wilson-spy', JSON.stringify(next))
  }
  const addExpense = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const amount = Number(data.get('amount'))
    if (!amount) return
    const next = [...expenses, { id: Date.now(), category: data.get('category'), note: data.get('note') || 'Trip expense', amount }]
    setExpenses(next); localStorage.setItem('wilson-expenses', JSON.stringify(next)); event.currentTarget.reset()
  }
  const removeExpense = (id) => {
    const next = expenses.filter((item) => item.id !== id)
    setExpenses(next); localStorage.setItem('wilson-expenses', JSON.stringify(next))
  }
  const updateBudget = (value) => {
    const next = Number(value) || 0
    setBudget(next); localStorage.setItem('wilson-budget', JSON.stringify(next))
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setTab('home')} aria-label="Go home">
          <span className="brand-mark">WA</span>
          <span><strong>Wilson Adventure</strong><small>Tennessee 2026</small></span>
        </button>
        <div className="points-pill"><span>✦</span>{points.toLocaleString()}</div>
      </header>

      <main>
        {tab === 'home' && <Home day={today} selectedDay={selectedDay} setSelectedDay={setSelectedDay} progress={progress} doneCount={doneCount} checked={checked} updateChecked={updateChecked} setTab={setTab} />}
        {tab === 'trip' && <Trip selectedDay={selectedDay} setSelectedDay={setSelectedDay} checked={checked} updateChecked={updateChecked} />}
        {tab === 'play' && <Play spy={spy} toggleSpy={toggleSpy} points={points} />}
        {tab === 'budget' && <Budget budget={budget} updateBudget={updateBudget} spent={spent} expenses={expenses} addExpense={addExpense} removeExpense={removeExpense} />}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        {navItems.map(([id, icon, label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}><span>{icon}</span>{label}</button>)}
      </nav>
    </div>
  )
}

function Home({ day, selectedDay, setSelectedDay, progress, doneCount, checked, updateChecked, setTab }) {
  const completedToday = day.stops.filter((_, index) => checked[`${day.id}-${index}`]).length
  const nextTask = day.stops.find((_, index) => !checked[`${day.id}-${index}`]) || 'Day complete — great work!'
  return <>
    <section className="hero">
      <div className="eyebrow">THE WILSON FAMILY ROAD TRIP</div>
      <h1>Adventure is<br /><em>just ahead.</em></h1>
      <p>Seven states, eleven days, one unforgettable family adventure.</p>
      <div className="route-line"><b>UT</b><span></span><i>🚙</i><span></span><b>TN</b></div>
    </section>

    <section className="content overlap">
      <div className="section-heading"><div><span className="eyebrow dark">TODAY’S ROUTE</span><h2>{day.from} <span>→</span> {day.to}</h2></div><button className="text-button" onClick={() => setTab('trip')}>Full trip</button></div>
      <div className="day-strip">
        {tripDays.slice(0, 5).map((item, index) => <button key={item.id} className={selectedDay === index ? 'selected' : ''} onClick={() => setSelectedDay(index)}><small>{item.date.split(',')[0]}</small><b>{item.short}</b></button>)}
      </div>

      <article className="route-card">
        <div className="route-top"><span>{day.label} · {day.date}</span><span className="miles">{day.miles ? `${day.miles} mi` : 'Explore'}</span></div>
        <div className="city-row"><div><i></i><small>FROM</small><strong>{day.from}</strong></div><div className="road"><span></span><b>→</b></div><div><i></i><small>TO</small><strong>{day.to}</strong></div></div>
        <div className="route-meta"><span>◷ {day.drive}</span><span>⌂ {day.hotel}</span></div>
        {day.warning && <div className="warning">⚠ {day.warning}</div>}
        <a className="primary-button" href={day.map} target="_blank" rel="noreferrer">Open route in Maps <span>↗</span></a>
      </article>

      <div className="progress-card">
        <div className="progress-ring" style={{ '--progress': `${progress * 3.6}deg` }}><div><b>{progress}%</b><small>TRIP</small></div></div>
        <div><span className="eyebrow dark">ADVENTURE PROGRESS</span><h3>{doneCount} moments completed</h3><p>Your checklists and game finds are saved on this device.</p></div>
      </div>

      <div className="section-heading compact"><div><span className="eyebrow dark">UP NEXT</span><h2>{nextTask}</h2></div><span className="task-count">{completedToday}/{day.stops.length}</span></div>
      <div className="quick-list">
        {day.stops.slice(0, 4).map((task, index) => {
          const id = `${day.id}-${index}`
          return <label key={id} className={checked[id] ? 'done' : ''}><input type="checkbox" checked={!!checked[id]} onChange={() => updateChecked(id)} /><span className="checkmark">✓</span><span>{task}</span></label>
        })}
      </div>
      <button className="secondary-button" onClick={() => setTab('trip')}>View today’s full checklist</button>
    </section>
  </>
}

function Trip({ selectedDay, setSelectedDay, checked, updateChecked }) {
  const day = tripDays[selectedDay]
  return <section className="page content">
    <span className="eyebrow dark">ROAD READY</span><h1 className="page-title">Your itinerary</h1><p className="lede">Tap a day, check off each moment, and open the route when you are ready to roll.</p>
    <div className="timeline-tabs">
      {tripDays.map((item, index) => <button key={item.id} className={selectedDay === index ? 'active' : ''} onClick={() => setSelectedDay(index)}><small>{item.label}</small><b>{item.short}</b></button>)}
    </div>
    <article className="itinerary-card">
      <div className="itinerary-title"><div><span>{day.date}</span><h2>{day.from} → {day.to}</h2></div><a href={day.map} target="_blank" rel="noreferrer">Navigate ↗</a></div>
      <div className="trip-facts"><span><b>{day.miles || 'Local'}</b><small>{day.miles ? 'MILES' : 'ROUTE'}</small></span><span><b>{day.drive}</b><small>DRIVE TIME</small></span></div>
      <div className="hotel"><span>⌂</span><div><small>TONIGHT’S STAY</small><strong>{day.hotel}</strong></div></div>
      {day.warning && <div className="warning">⚠ {day.warning}</div>}
      <h3>Day checklist</h3>
      <div className="full-checklist">
        {day.stops.map((task, index) => {
          const id = `${day.id}-${index}`
          return <label key={id} className={checked[id] ? 'done' : ''}><input type="checkbox" checked={!!checked[id]} onChange={() => updateChecked(id)} /><span className="number">{checked[id] ? '✓' : index + 1}</span><span>{task}</span></label>
        })}
      </div>
    </article>
  </section>
}

function Play({ spy, toggleSpy, points }) {
  const questions = useMemo(() => ['Would you rather explore a cave or climb a mountain?', 'If our car could talk, what would it say?', 'What should our family adventure mascot be?', 'Would you rather have a picnic by a river or on a mountaintop?'], [])
  const [question, setQuestion] = useState(0)
  return <section className="page content play-page">
    <span className="eyebrow dark">KIDS ZONE</span><h1 className="page-title">Play the miles away</h1><p className="lede">Every find earns 25 adventure points. Grown-ups: only tap when it’s safe.</p>
    <div className="score-banner"><span>✦</span><div><small>FAMILY SCORE</small><strong>{points.toLocaleString()} points</strong></div><b>{spy.length}/{spyItems.length}</b></div>
    <article className="game-card"><div className="game-heading"><div><span>I SPY</span><h2>Roadside scavenger hunt</h2></div><i>👀</i></div>
      <div className="spy-grid">{spyItems.map((item) => <button key={item} className={spy.includes(item) ? 'found' : ''} onClick={() => toggleSpy(item)}><span>{spy.includes(item) ? '✓' : '○'}</span>{item}</button>)}</div>
    </article>
    <article className="question-card"><span className="eyebrow">FAMILY QUESTION</span><p>“{questions[question]}”</p><button onClick={() => setQuestion((question + 1) % questions.length)}>Next question →</button></article>
    <div className="coming-grid"><div><span>▦</span><b>Road Trip Bingo</b><small>Coming next</small></div><div><span>ABC</span><b>Alphabet Hunt</b><small>Coming next</small></div></div>
  </section>
}

function Budget({ budget, updateBudget, spent, expenses, addExpense, removeExpense }) {
  const remaining = budget - spent
  const percent = Math.min(100, budget ? Math.round((spent / budget) * 100) : 0)
  return <section className="page content">
    <span className="eyebrow dark">TRIP WALLET</span><h1 className="page-title">Adventure budget</h1><p className="lede">Quickly record purchases. Everything stays private on this device.</p>
    <article className="budget-hero"><small>REMAINING</small><strong className={remaining < 0 ? 'negative' : ''}>${remaining.toFixed(2)}</strong><div className="budget-bar"><span style={{ width: `${percent}%` }}></span></div><div><span>${spent.toFixed(2)} spent</span><label>of $<input aria-label="Total trip budget" type="number" value={budget} onChange={(e) => updateBudget(e.target.value)} /></label></div></article>
    <form className="expense-form" onSubmit={addExpense}><h2>Add an expense</h2><div className="form-row"><label><span>Category</span><select name="category"><option>Gas</option><option>Food</option><option>Hotel</option><option>Attraction</option><option>Souvenir</option><option>Other</option></select></label><label><span>Amount</span><input name="amount" type="number" step="0.01" min="0" placeholder="0.00" /></label></div><label><span>Note</span><input name="note" placeholder="What was it for?" /></label><button className="primary-button" type="submit">Add expense</button></form>
    <div className="expense-list"><div className="section-heading compact"><h2>Recent expenses</h2><span>{expenses.length} items</span></div>{expenses.length === 0 ? <div className="empty-state"><span>↗</span><p>No expenses yet. Your first fill-up can go here.</p></div> : expenses.slice().reverse().map((item) => <div className="expense" key={item.id}><span>{item.category.slice(0, 1)}</span><div><b>{item.note}</b><small>{item.category}</small></div><strong>${Number(item.amount).toFixed(2)}</strong><button aria-label={`Remove ${item.note}`} onClick={() => removeExpense(item.id)}>×</button></div>)}</div>
  </section>
}

export default App
