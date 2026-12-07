import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

function Saved() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [hostels, setHostels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setReady(true)
    })
    return unsub
  }, [])

  useEffect(() => {
    if (!user) return
    const load = async () => {
      setLoading(true)
      try {
        const savedSnap = await getDocs(collection(db, 'users', user.uid, 'saved'))
        const ids = savedSnap.docs.map((d) => d.id)
        const hostelSnap = await getDocs(collection(db, 'hostels'))
        const list = hostelSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((h) => ids.includes(h.id))
        setHostels(list)
      } catch (err) {
        setError('Could not load: ' + err.message)
      }
      setLoading(false)
    }
    load()
  }, [user])

  const remove = async (hostelId) => {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'saved', hostelId))
      setHostels(hostels.filter((h) => h.id !== hostelId))
    } catch (err) {
      setError('Could not remove: ' + err.message)
    }
  }

  if (!ready) return <div className="search-page"><p className="muted">Loading...</p></div>

  if (!user) {
    return (
      <div className="search-page">
        <h1>Saved hostels</h1>
        <p className="muted">Please <Link to="/login">login</Link> to see your saved hostels.</p>
      </div>
    )
  }

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Your saved hostels ♥</h1>
        <p className="muted">Compare the hostels you liked, all in one place.</p>
      </div>

      {error && <p className="auth-error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}

      {!loading && hostels.length === 0 && (
        <div className="empty">
          <p>You have not saved any hostel yet.</p>
          <Link to="/hostels" className="card-btn" style={{ display: 'inline-block', width: 'auto', padding: '11px 20px', textDecoration: 'none' }}>
            Browse hostels
          </Link>
        </div>
      )}

      <div className="hostel-grid">
        {hostels.map((h) => (
          <div key={h.id} className="hostel-card">
            <div className="hostel-banner">
              <button
                type="button"
                className="heart-btn on"
                onClick={() => remove(h.id)}
                aria-label="Remove from saved"
              >
                ♥
              </button>
              <span className="banner-emoji">{h.emoji}</span>
              <span className="rating">⭐ {h.rating}</span>
            </div>

            <div className="hostel-body">
              <h4>{h.name}</h4>
              <p className="muted small">📍 {h.area} · {h.metro} km from metro</p>
              <p className="hostel-price">Rs {h.price} <span>per month · {h.sharing} sharing</span></p>

              <div className="safety">
                <span className={h.cctv ? 'safe on' : 'safe'}>{h.cctv ? '✔' : '✖'} CCTV</span>
                <span className={h.guard ? 'safe on' : 'safe'}>{h.guard ? '✔' : '✖'} Security guard</span>
              </div>

              <button className="card-btn" onClick={() => navigate('/hostel/' + h.id)}>
                View details
              </button>
              <button className="card-btn ghost" onClick={() => remove(h.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Saved