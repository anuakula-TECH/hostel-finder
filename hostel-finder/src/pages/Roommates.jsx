import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, setDoc, collection, getDocs, query, where } from 'firebase/firestore'
import { auth, db } from '../firebase'

const areas = ['Ameerpet', 'Madhapur', 'Gachibowli', 'Kukatpally', 'Hitech City']

function score(me, other) {
  let s = 0
  if (me.area === other.area) s += 30
  const diff = Math.abs(me.budget - other.budget)
  if (diff <= 1000) s += 25
  else if (diff <= 2000) s += 12
  if (me.sleep === other.sleep) s += 15
  if (me.clean === other.clean) s += 15
  if (me.food === other.food || me.food === 'Any' || other.food === 'Any') s += 15
  return s
}

function Roommates() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [form, setForm] = useState({
    area: 'Madhapur', budget: 6000, sleep: 'Early sleeper',
    clean: 'Very tidy', food: 'Any', about: '', visible: true,
  })
  const [saved, setSaved] = useState(false)
  const [msg, setMsg] = useState('')
  const [matches, setMatches] = useState([])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        try {
          const snap = await getDoc(doc(db, 'profiles', u.uid))
          if (snap.exists()) {
            setForm({ ...form, ...snap.data() })
            setSaved(true)
          }
        } catch (err) {
          setMsg('Could not load profile: ' + err.message)
        }
      }
      setReady(true)
    })
    return unsub
  }, [])

  useEffect(() => {
    if (user && saved) loadMatches()
  }, [user, saved])

  const loadMatches = async () => {
    try {
      const q = query(collection(db, 'profiles'), where('visible', '==', true))
      const snap = await getDocs(q)
      const list = snap.docs
        .filter((d) => d.id !== user.uid)
        .map((d) => ({ id: d.id, ...d.data(), match: score(form, d.data()) }))
        .sort((a, b) => b.match - a.match)
      setMatches(list)
    } catch (err) {
      setMsg('Could not load matches: ' + err.message)
    }
  }

  const change = (key, value) => setForm({ ...form, [key]: value })

  const handleSave = async (e) => {
    e.preventDefault()
    setMsg('')
    try {
      await setDoc(doc(db, 'profiles', user.uid), {
        ...form,
        budget: Number(form.budget),
        name: user.displayName || 'NestMate user',
      })
      setSaved(true)
      setMsg('Profile saved!')
      loadMatches()
    } catch (err) {
      setMsg('Could not save: ' + err.message)
    }
  }

  if (!ready) return <div className="search-page"><p className="muted">Loading...</p></div>

  if (!user) {
    return (
      <div className="search-page">
        <h1>Find your roommate</h1>
        <p className="muted">Please <Link to="/login">login</Link> or <Link to="/signup">sign up</Link> to find roommates.</p>
      </div>
    )
  }

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Find your roommate</h1>
        <p className="muted">Tell us about yourself and we will match you with women who have similar choices.</p>
      </div>

      <div className="search-layout">
        <form className="filter-panel" onSubmit={handleSave}>
          <h3>Your profile</h3>

          <label className="f-label">Preferred area</label>
          <select value={form.area} onChange={(e) => change('area', e.target.value)}>
            {areas.map((a) => <option key={a}>{a}</option>)}
          </select>

          <label className="f-label">Your budget (Rs per month)</label>
          <input type="number" min="3000" max="15000" step="500" value={form.budget}
            onChange={(e) => change('budget', e.target.value)} />

          <label className="f-label">Sleep time</label>
          <select value={form.sleep} onChange={(e) => change('sleep', e.target.value)}>
            <option>Early sleeper</option>
            <option>Night owl</option>
          </select>

          <label className="f-label">Cleanliness</label>
          <select value={form.clean} onChange={(e) => change('clean', e.target.value)}>
            <option>Very tidy</option>
            <option>Average</option>
            <option>Relaxed</option>
          </select>

          <label className="f-label">Food habit</label>
          <select value={form.food} onChange={(e) => change('food', e.target.value)}>
            <option>Any</option>
            <option>Veg</option>
            <option>Non-veg</option>
          </select>

          <label className="f-label">About you (short)</label>
          <input type="text" maxLength="100" value={form.about}
            onChange={(e) => change('about', e.target.value)} placeholder="Software engineer, loves music" />

          <label className="check" style={{ marginTop: 16 }}>
            <input type="checkbox" checked={form.visible}
              onChange={(e) => change('visible', e.target.checked)} /> Show my profile to other women
          </label>

          <button type="submit" className="card-btn">Save profile</button>
          {msg && <p className="notice">{msg}</p>}
        </form>

        <section className="results">
          <div className="results-top">
            <strong>{saved ? matches.length + ' possible roommate(s)' : 'Save your profile to see matches'}</strong>
          </div>

          {saved && matches.length === 0 && (
            <div className="empty"><p>No other profiles yet. Invite a friend to join NestMate!</p></div>
          )}

          <div className="hostel-grid">
            {matches.map((m) => (
              <div key={m.id} className="hostel-card">
                <div className="hostel-body">
                  <h4>{m.name}</h4>
                  <p className="hostel-price">{m.match}% match</p>
                  <p className="muted small">📍 {m.area} · Rs {m.budget} per month</p>
                  <div className="badges">
                    <span className="badge on">{m.sleep}</span>
                    <span className="badge on">{m.clean}</span>
                    <span className="badge on">{m.food}</span>
                  </div>
                  {m.about && <p className="muted small">"{m.about}"</p>}
                  <button className="card-btn" onClick={() => navigate('/chat/' + m.id)}>
                    Say hello
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Roommates