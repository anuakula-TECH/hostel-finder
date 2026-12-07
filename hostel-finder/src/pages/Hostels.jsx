import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '../firebase'

const sampleHostels = [
  { name: 'Sri Lakshmi Women Hostel', area: 'Ameerpet', price: 6500, sharing: 'Double', ac: true, washingMachine: true, tv: true, cctv: true, guard: true, curfew: '10:00 PM', metro: 0.4, rating: 4.5, food: 'Veg and Non-veg', emoji: '🏠' },
  { name: 'Sai Ladies PG', area: 'Madhapur', price: 8000, sharing: 'Single', ac: true, washingMachine: true, tv: false, cctv: true, guard: true, curfew: '10:30 PM', metro: 1.2, rating: 4.3, food: 'Veg and Non-veg', emoji: '🌸' },
  { name: 'Comfort Women Hostel', area: 'Gachibowli', price: 5500, sharing: 'Triple', ac: false, washingMachine: true, tv: true, cctv: true, guard: true, curfew: '10:00 PM', metro: 2.5, rating: 4.1, food: 'Veg', emoji: '🛏️' },
  { name: 'Green Valley Ladies Hostel', area: 'Kukatpally', price: 4500, sharing: 'Triple', ac: false, washingMachine: false, tv: false, cctv: true, guard: false, curfew: '9:30 PM', metro: 0.8, rating: 3.9, food: 'Veg and Non-veg', emoji: '🌿' },
  { name: 'Royal Women PG', area: 'Hitech City', price: 9500, sharing: 'Single', ac: true, washingMachine: true, tv: true, cctv: true, guard: true, curfew: '11:00 PM', metro: 0.6, rating: 4.7, food: 'Veg and Non-veg', emoji: '👑' },
  { name: 'Sunrise Ladies Hostel', area: 'Madhapur', price: 6000, sharing: 'Double', ac: false, washingMachine: true, tv: true, cctv: true, guard: true, curfew: '10:00 PM', metro: 1.5, rating: 4.2, food: 'Veg and Non-veg', emoji: '🌅' },
  { name: 'Pearl Women PG', area: 'Gachibowli', price: 7500, sharing: 'Double', ac: true, washingMachine: false, tv: true, cctv: true, guard: true, curfew: '10:30 PM', metro: 2.0, rating: 4.4, food: 'Veg', emoji: '🦪' },
  { name: 'Lotus Ladies Hostel', area: 'Ameerpet', price: 5000, sharing: 'Triple', ac: false, washingMachine: true, tv: false, cctv: false, guard: true, curfew: '9:30 PM', metro: 0.3, rating: 3.8, food: 'Veg and Non-veg', emoji: '🪷' },
]

const areas = [
  'All areas', 'Madhapur', 'Hitech City', 'Gachibowli', 'Kondapur', 'Financial District',
  'Narsingi', 'Aziznagar', 'Kukatpally', 'Kukatpally / KPHB', 'Miyapur', 'Nizampet',
  'Ameerpet', 'SR Nagar', 'Begumpet', 'Banjara Hills', 'Jubilee Hills', 'Mehdipatnam',
  'Secunderabad', 'Himayatnagar', 'Dilsukhnagar', 'LB Nagar', 'Uppal',
]
const sharingTypes = ['Any', 'Single', 'Double', 'Triple']

function Hostels() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [savedIds, setSavedIds] = useState([])
  const [hostels, setHostels] = useState([])
  const [loading, setLoading] = useState(true)
  const [dbError, setDbError] = useState('')
  const [area, setArea] = useState('All areas')
  const [sharing, setSharing] = useState('Any')
  const [maxPrice, setMaxPrice] = useState(10000)
  const [needAC, setNeedAC] = useState(false)
  const [needWashing, setNeedWashing] = useState(false)
  const [needTV, setNeedTV] = useState(false)
  const [sortBy, setSortBy] = useState('rating')

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return unsub
  }, [])

  useEffect(() => {
    if (!user) {
      setSavedIds([])
      return
    }
    const unsub = onSnapshot(
      collection(db, 'users', user.uid, 'saved'),
      (snap) => setSavedIds(snap.docs.map((d) => d.id)),
      () => {}
    )
    return unsub
  }, [user])

  const toggleSave = async (hostelId) => {
    if (!user) {
      navigate('/login')
      return
    }
    const ref = doc(db, 'users', user.uid, 'saved', hostelId)
    try {
      if (savedIds.includes(hostelId)) {
        await deleteDoc(ref)
      } else {
        await setDoc(ref, { savedAt: Date.now() })
      }
    } catch (err) {
      setDbError('Could not save: ' + err.message)
    }
  }

  const loadHostels = async () => {
    setLoading(true)
    setDbError('')
    try {
      const snapshot = await getDocs(collection(db, 'hostels'))
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      setHostels(list)
    } catch (err) {
      setDbError('Could not load: ' + err.message)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadHostels()
  }, [])

  const uploadSamples = async () => {
    setLoading(true)
    try {
      for (const h of sampleHostels) {
        await addDoc(collection(db, 'hostels'), h)
      }
    } catch (err) {
      setDbError('Upload failed. Check your Firestore rules.')
    }
    await loadHostels()
  }

  const resetFilters = () => {
    setArea('All areas')
    setSharing('Any')
    setMaxPrice(10000)
    setNeedAC(false)
    setNeedWashing(false)
    setNeedTV(false)
  }

  const filtered = hostels
    .filter((h) => {
      if (area !== 'All areas' && h.area !== area) return false
      if (sharing !== 'Any' && h.sharing !== sharing) return false
      if (h.price > maxPrice) return false
      if (needAC && !h.ac) return false
      if (needWashing && !h.washingMachine) return false
      if (needTV && !h.tv) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price
      if (sortBy === 'metro') return a.metro - b.metro
      return (b.rating || 0) - (a.rating || 0)
    })

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Find your hostel in Hyderabad</h1>
        <p className="muted">Women-only hostels with safety details, so you can decide with confidence.</p>
      </div>

      <div className="search-layout">
        <aside className="filter-panel">
          <div className="filter-title">
            <h3>Filters</h3>
            <button className="link-btn" onClick={resetFilters}>Reset</button>
          </div>

          <label className="f-label">Area</label>
          <select value={area} onChange={(e) => setArea(e.target.value)}>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>

          <label className="f-label">Sharing type</label>
          <select value={sharing} onChange={(e) => setSharing(e.target.value)}>
            {sharingTypes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <label className="f-label">Budget up to: <strong>Rs {maxPrice}</strong> per month</label>
          <input
            type="range"
            min="3000"
            max="10000"
            step="500"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
          />

          <label className="f-label">Facilities</label>
          <label className="check"><input type="checkbox" checked={needAC} onChange={(e) => setNeedAC(e.target.checked)} /> AC</label>
          <label className="check"><input type="checkbox" checked={needWashing} onChange={(e) => setNeedWashing(e.target.checked)} /> Washing machine</label>
          <label className="check"><input type="checkbox" checked={needTV} onChange={(e) => setNeedTV(e.target.checked)} /> TV</label>
        </aside>

        <section className="results">
          <div className="results-top">
            <strong>{filtered.length} hostel(s) found</strong>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="rating">Sort: Best rated</option>
              <option value="price">Sort: Lowest price</option>
              <option value="metro">Sort: Nearest metro</option>
            </select>
          </div>

          {dbError && <p className="auth-error">{dbError}</p>}
          {loading && <p className="muted">Loading hostels...</p>}

          {!loading && hostels.length === 0 && !dbError && (
            <div className="empty">
              <p>Your database is empty.</p>
              <button className="card-btn" style={{ width: 'auto', padding: '11px 20px' }} onClick={uploadSamples}>
                Upload 8 sample hostels
              </button>
            </div>
          )}

          {!loading && hostels.length > 0 && filtered.length === 0 && (
            <div className="empty">
              <p>No hostels match your filters.</p>
              <button className="link-btn" onClick={resetFilters}>Clear all filters</button>
            </div>
          )}

          <div className="hostel-grid">
            {filtered.map((h) => (
              <div key={h.id} className="hostel-card">
                <div className={h.photo ? 'hostel-banner has-photo' : 'hostel-banner'}>
                  {h.photo ? (
                    <img
                      className="banner-photo"
                      src={h.photo}
                      alt={h.name}
                      loading="lazy"
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                  ) : (
                    <span className="banner-emoji">{h.emoji}</span>
                  )}
                  <button
                    type="button"
                    className={savedIds.includes(h.id) ? 'heart-btn on' : 'heart-btn'}
                    onClick={() => toggleSave(h.id)}
                    aria-label="Save hostel"
                  >
                    {savedIds.includes(h.id) ? '♥' : '♡'}
                  </button>
                  <span className="rating">{h.rating ? '⭐ ' + h.rating : '🆕 New'}</span>
                </div>

                <div className="hostel-body">
                  <h4>{h.name}</h4>
                  {h.verified === false && <span className="dir-tag">Not verified yet</span>}
                  <p className="muted small">📍 {h.area} · {h.metro} km from metro</p>

                  <p className="hostel-price">Rs {h.price} <span>per month · {h.sharing} sharing</span></p>

                  <div className="badges">
                    <span className={h.ac ? 'badge on' : 'badge'}>{h.ac ? 'AC' : 'Non-AC'}</span>
                    <span className={h.washingMachine ? 'badge on' : 'badge'}>Washing machine</span>
                    <span className={h.tv ? 'badge on' : 'badge'}>TV</span>
                  </div>

                  <div className="safety">
                    <span className={h.cctv ? 'safe on' : 'safe'}>{h.cctv ? '✔' : '✖'} CCTV</span>
                    <span className={h.guard ? 'safe on' : 'safe'}>{h.guard ? '✔' : '✖'} Security guard</span>
                    <span className="safe on">🕙 Curfew {h.curfew}</span>
                  </div>

                  <p className="muted small">🍽️ {h.food}</p>

                  <button className="card-btn" onClick={() => navigate('/hostel/' + h.id)}>
                    View details
                  </button>
                  <button className="card-btn ghost" onClick={() => navigate('/roommates')}>
                    Find roommates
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

export default Hostels