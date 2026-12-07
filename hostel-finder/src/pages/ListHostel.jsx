import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'

const places = [
  'Madhapur', 'Hitech City', 'Gachibowli', 'Kondapur', 'Financial District', 'Narsingi',
  'Aziznagar', 'Kukatpally / KPHB', 'Miyapur', 'Nizampet', 'Ameerpet', 'SR Nagar',
  'Begumpet', 'Banjara Hills', 'Jubilee Hills', 'Mehdipatnam', 'Secunderabad',
  'Himayatnagar', 'Dilsukhnagar', 'LB Nagar', 'Uppal',
]

const emptyForm = {
  name: '',
  place: 'Madhapur',
  address: '',
  ownerName: '',
  phone: '',
  price: '',
  sharing: 'Double',
  food: 'Veg and Non-veg',
  curfew: '',
  ac: false,
  washingMachine: false,
  tv: false,
  cctv: false,
  guard: false,
  policeReg: '',
  consent: false,
}

function ListHostel() {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setReady(true)
    })
    return unsub
  }, [])

  const change = (key, value) => setForm({ ...form, [key]: value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMsg('')
    if (form.name.trim().length < 3) {
      setMsg('Please type the hostel name.')
      return
    }
    if (form.phone.replace(/\D/g, '').length < 10) {
      setMsg('Please type a 10 digit phone number.')
      return
    }
    if (!form.consent) {
      setMsg('Please tick the box to confirm you are the owner or manager.')
      return
    }
    try {
      await addDoc(collection(db, 'submissions'), {
        ...form,
        name: form.name.trim(),
        price: Number(form.price) || 0,
        submittedBy: user.uid,
        status: 'pending',
        createdAt: serverTimestamp(),
      })
      setForm(emptyForm)
      setDone(true)
    } catch (err) {
      setMsg('Could not send: ' + err.message)
    }
  }

  if (!ready) return <div className="search-page"><p className="muted">Loading...</p></div>

  if (!user) {
    return (
      <div className="search-page">
        <h1>List your hostel</h1>
        <p className="muted">
          Please <Link to="/login">login</Link> or <Link to="/signup">sign up</Link> first, then come back to list your hostel.
        </p>
      </div>
    )
  }

  if (done) {
    return (
      <div className="search-page">
        <div className="list-wrap">
          <h1>Thank you! 🎉</h1>
          <p className="muted">
            We received your hostel. Our team will call you to check the details. After that,
            your hostel will appear on NestMate.
          </p>
          <button className="card-btn" style={{ width: 'auto', padding: '11px 20px' }} onClick={() => setDone(false)}>
            List another hostel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>List your hostel on NestMate</h1>
        <p className="muted">
          Free for women's hostel owners. We call you to check the details before your hostel goes live.
        </p>
      </div>

      <form className="admin-form list-wrap" onSubmit={handleSubmit}>
        <h3>Hostel details</h3>

        <label>Hostel name</label>
        <input type="text" value={form.name} onChange={(e) => change('name', e.target.value)} />

        <label>Area</label>
        <select value={form.place} onChange={(e) => change('place', e.target.value)}>
          {places.map((p) => <option key={p}>{p}</option>)}
        </select>

        <label>Full address</label>
        <input type="text" value={form.address} onChange={(e) => change('address', e.target.value)} placeholder="Plot no, street, landmark" />

        <label>Starting rent (Rs per month)</label>
        <input type="number" min="0" step="500" value={form.price} onChange={(e) => change('price', e.target.value)} />

        <label>Sharing type</label>
        <select value={form.sharing} onChange={(e) => change('sharing', e.target.value)}>
          <option>Single</option>
          <option>Double</option>
          <option>Triple</option>
          <option>Four or more</option>
        </select>

        <label>Food</label>
        <select value={form.food} onChange={(e) => change('food', e.target.value)}>
          <option>Veg and Non-veg</option>
          <option>Veg</option>
          <option>No food</option>
        </select>

        <label>Curfew time</label>
        <input type="text" value={form.curfew} onChange={(e) => change('curfew', e.target.value)} placeholder="10:00 PM" />

        <label>Facilities and safety</label>
        <div className="admin-checks">
          <label className="check"><input type="checkbox" checked={form.ac} onChange={(e) => change('ac', e.target.checked)} /> AC</label>
          <label className="check"><input type="checkbox" checked={form.washingMachine} onChange={(e) => change('washingMachine', e.target.checked)} /> Washing machine</label>
          <label className="check"><input type="checkbox" checked={form.tv} onChange={(e) => change('tv', e.target.checked)} /> TV</label>
          <label className="check"><input type="checkbox" checked={form.cctv} onChange={(e) => change('cctv', e.target.checked)} /> CCTV cameras</label>
          <label className="check"><input type="checkbox" checked={form.guard} onChange={(e) => change('guard', e.target.checked)} /> Security guard</label>
        </div>

        <label>Police registration number (if you have one)</label>
        <input type="text" value={form.policeReg} onChange={(e) => change('policeReg', e.target.value)} />

        <h3 style={{ marginTop: 24 }}>Your contact (only the NestMate team can see this)</h3>

        <label>Your name</label>
        <input type="text" value={form.ownerName} onChange={(e) => change('ownerName', e.target.value)} />

        <label>Phone number</label>
        <input type="text" value={form.phone} onChange={(e) => change('phone', e.target.value)} placeholder="10 digit mobile number" />

        <label className="check" style={{ marginTop: 18 }}>
          <input type="checkbox" checked={form.consent} onChange={(e) => change('consent', e.target.checked)} />
          I am the owner or manager of this hostel, and I allow NestMate to list it.
        </label>

        <button type="submit" className="card-btn">Send my hostel</button>
        {msg && <p className="auth-error">{msg}</p>}
      </form>
    </div>
  )
}

export default ListHostel