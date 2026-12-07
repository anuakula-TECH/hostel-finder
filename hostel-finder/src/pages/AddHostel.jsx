import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, addDoc, getDocs, doc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'

const ADMIN_UID = 'MVJSB45YAtOieWdAhxasp9q2r153'
const CLOUD_NAME = 'c1jvobn1'
const UPLOAD_PRESET = 'nestmate'

const places = [
  'Madhapur', 'Hitech City', 'Gachibowli', 'Kondapur', 'Financial District', 'Narsingi',
  'Aziznagar', 'Kukatpally / KPHB', 'Miyapur', 'Nizampet', 'Ameerpet', 'SR Nagar',
  'Begumpet', 'Banjara Hills', 'Jubilee Hills', 'Mehdipatnam', 'Secunderabad',
  'Himayatnagar', 'Dilsukhnagar', 'LB Nagar', 'Uppal',
]

const emptyForm = {
  name: '',
  area: 'Madhapur',
  price: 6000,
  sharing: 'Double',
  ac: false,
  washingMachine: false,
  tv: false,
  cctv: false,
  guard: false,
  curfew: '10:00 PM',
  metro: 1,
  food: 'Veg and Non-veg',
  emoji: '🏠',
  photo: '',
  consent: false,
}

function AddHostel() {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [hostels, setHostels] = useState([])
  const [msg, setMsg] = useState('')
  const [uploading, setUploading] = useState(false)

  const isAdmin = user && user.uid === ADMIN_UID

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setReady(true)
    })
    return unsub
  }, [])

  const loadHostels = async (u) => {
    try {
      const snap = await getDocs(collection(db, 'hostels'))
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setHostels(u.uid === ADMIN_UID ? list : list.filter((h) => h.ownerId === u.uid))
    } catch (err) {
      setMsg('Could not load hostels: ' + err.message)
    }
  }

  useEffect(() => {
    if (user) loadHostels(user)
  }, [user])

  const change = (key, value) => setForm({ ...form, [key]: value })

  const handlePhoto = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setMsg('')
    if (!file.type.startsWith('image/')) {
      setMsg('Please choose a photo (jpg or png).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setMsg('This photo is too big. Please choose one under 5 MB.')
      return
    }
    setUploading(true)
    try {
      const data = new FormData()
      data.append('file', file)
      data.append('upload_preset', UPLOAD_PRESET)
      const res = await fetch('https://api.cloudinary.com/v1_1/' + CLOUD_NAME + '/image/upload', {
        method: 'POST',
        body: data,
      })
      const json = await res.json()
      if (json.secure_url) {
        setForm((f) => ({ ...f, photo: json.secure_url }))
      } else {
        setMsg('Upload failed: ' + (json.error ? json.error.message : 'please try again.'))
      }
    } catch (err) {
      setMsg('Upload failed. Check your internet and try again.')
    }
    setUploading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMsg('')
    if (form.name.trim().length < 3) {
      setMsg('Please type the hostel name.')
      return
    }
    if (!form.consent) {
      setMsg('Please tick the box to confirm the details are true.')
      return
    }
    const { consent, ...data } = form
    try {
      await addDoc(collection(db, 'hostels'), {
        ...data,
        name: form.name.trim(),
        price: Number(form.price),
        metro: Number(form.metro),
        rating: 0,
        ownerId: user.uid,
        verified: !!isAdmin,
        createdAt: serverTimestamp(),
      })
      setForm(emptyForm)
      setMsg('Hostel added! It is now on the Find Hostels page.')
      loadHostels(user)
    } catch (err) {
      setMsg('Could not add: ' + err.message)
    }
  }

  const remove = async (hostelId, name) => {
    if (!window.confirm('Delete ' + name + '?')) return
    try {
      await deleteDoc(doc(db, 'hostels', hostelId))
      setHostels(hostels.filter((h) => h.id !== hostelId))
    } catch (err) {
      setMsg('Could not delete: ' + err.message)
    }
  }

  if (!ready) return <div className="search-page"><p className="muted">Loading...</p></div>

  if (!user) {
    return (
      <div className="search-page">
        <h1>Add a hostel</h1>
        <p className="muted">
          Please <Link to="/login">login</Link> or <Link to="/signup">sign up</Link> first, then
          come back to add a hostel.
        </p>
      </div>
    )
  }

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Add a hostel</h1>
        <p className="muted">Know a women's hostel in Hyderabad? Add it so other women can find it.</p>
      </div>

      <div className="admin-grid">
        <form className="admin-form" onSubmit={handleSubmit}>
          <h3>Hostel details</h3>

          <label>Hostel name</label>
          <input type="text" value={form.name} onChange={(e) => change('name', e.target.value)} placeholder="Sri Lakshmi Women Hostel" />

          <label>Area</label>
          <select value={form.area} onChange={(e) => change('area', e.target.value)}>
            {places.map((p) => <option key={p}>{p}</option>)}
          </select>

          <label>Price (Rs per month)</label>
          <input type="number" min="1000" step="500" value={form.price} onChange={(e) => change('price', e.target.value)} />

          <label>Sharing type</label>
          <select value={form.sharing} onChange={(e) => change('sharing', e.target.value)}>
            <option>Single</option>
            <option>Double</option>
            <option>Triple</option>
          </select>

          <label>Food</label>
          <select value={form.food} onChange={(e) => change('food', e.target.value)}>
            <option>Veg and Non-veg</option>
            <option>Veg</option>
          </select>

          <label>Curfew time</label>
          <input type="text" value={form.curfew} onChange={(e) => change('curfew', e.target.value)} placeholder="10:00 PM" />

          <label>Distance from metro (km)</label>
          <input type="number" min="0" step="0.1" value={form.metro} onChange={(e) => change('metro', e.target.value)} />

          <label>Emoji for the card (shown when there is no photo)</label>
          <input type="text" maxLength="4" value={form.emoji} onChange={(e) => change('emoji', e.target.value)} />

          <label>Hostel photo</label>
          <div className="photo-box">
            {form.photo && <img className="photo-preview" src={form.photo} alt="Hostel preview" />}
            <input type="file" accept="image/*" onChange={handlePhoto} disabled={uploading} />
            {uploading && <p className="muted small">Uploading photo...</p>}
            {form.photo && !uploading && (
              <button type="button" className="link-btn" onClick={() => change('photo', '')}>
                Remove photo
              </button>
            )}
          </div>

          <label>Facilities and safety (tick only what is true)</label>
          <div className="admin-checks">
            <label className="check"><input type="checkbox" checked={form.ac} onChange={(e) => change('ac', e.target.checked)} /> AC</label>
            <label className="check"><input type="checkbox" checked={form.washingMachine} onChange={(e) => change('washingMachine', e.target.checked)} /> Washing machine</label>
            <label className="check"><input type="checkbox" checked={form.tv} onChange={(e) => change('tv', e.target.checked)} /> TV</label>
            <label className="check"><input type="checkbox" checked={form.cctv} onChange={(e) => change('cctv', e.target.checked)} /> CCTV</label>
            <label className="check"><input type="checkbox" checked={form.guard} onChange={(e) => change('guard', e.target.checked)} /> Security guard</label>
          </div>

          <label className="check" style={{ marginTop: 18 }}>
            <input type="checkbox" checked={form.consent} onChange={(e) => change('consent', e.target.checked)} />
            I confirm these details are true, and I have permission to use this photo.
          </label>

          <button type="submit" className="card-btn" disabled={uploading}>
            {uploading ? 'Please wait...' : 'Add hostel'}
          </button>
          {msg && <p className="notice">{msg}</p>}
        </form>

        <div className="admin-list">
          <h3>{isAdmin ? 'All hostels' : 'Hostels you added'} ({hostels.length})</h3>
          {hostels.length === 0 && <p className="muted small">Nothing here yet.</p>}
          {hostels.map((h) => (
            <div key={h.id} className="admin-item">
              {h.photo ? (
                <img className="admin-thumb" src={h.photo} alt={h.name} />
              ) : (
                <span className="admin-emoji">{h.emoji}</span>
              )}
              <div>
                <strong>{h.name}</strong>
                <div className="muted small">{h.area} · Rs {h.price} · {h.sharing}</div>
              </div>
              <button type="button" className="link-btn admin-del" onClick={() => remove(h.id, h.name)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default AddHostel