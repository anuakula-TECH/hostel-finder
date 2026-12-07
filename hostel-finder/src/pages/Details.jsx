import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import {
  doc, getDoc, collection, onSnapshot, setDoc, deleteDoc, serverTimestamp,
} from 'firebase/firestore'
import { auth, db } from '../firebase'

function stars(value) {
  const n = Math.round(value)
  return '★'.repeat(n) + '☆'.repeat(5 - n)
}

function Details() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [hostel, setHostel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return unsub
  }, [])

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, 'hostels', id))
        if (snap.exists()) setHostel({ id: snap.id, ...snap.data() })
        else setError('This hostel was not found.')
      } catch (err) {
        setError('Could not load: ' + err.message)
      }
      setLoading(false)
    }
    load()
  }, [id])

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'hostels', id, 'reviews'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => {
          const ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : Date.now()
          const tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : Date.now()
          return tb - ta
        })
        setReviews(list)
      },
      () => {}
    )
    return unsub
  }, [id])

  const myReview = user ? reviews.find((r) => r.id === user.uid) : null
  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null

  const submitReview = async (e) => {
    e.preventDefault()
    setMsg('')
    if (!user) {
      navigate('/login')
      return
    }
    if (text.trim().length < 3) {
      setMsg('Please write a few words.')
      return
    }
    try {
      await setDoc(doc(db, 'hostels', id, 'reviews', user.uid), {
        uid: user.uid,
        name: user.displayName || 'NestMate user',
        rating: Number(rating),
        text: text.trim(),
        createdAt: serverTimestamp(),
      })
      setText('')
      setMsg('Thank you for your review!')
    } catch (err) {
      setMsg('Could not save: ' + err.message)
    }
  }

  const removeReview = async () => {
    try {
      await deleteDoc(doc(db, 'hostels', id, 'reviews', user.uid))
      setMsg('Your review was removed.')
    } catch (err) {
      setMsg('Could not remove: ' + err.message)
    }
  }

  if (loading) return <div className="search-page"><p className="muted">Loading...</p></div>

  if (error || !hostel) {
    return (
      <div className="search-page">
        <p className="auth-error">{error || 'Hostel not found.'}</p>
        <Link to="/hostels" className="link-btn">← Back to hostels</Link>
      </div>
    )
  }

  const h = hostel

  const items = [
    { label: 'CCTV cameras', ok: h.cctv },
    { label: 'Security guard', ok: h.guard },
    { label: 'Air conditioning', ok: h.ac },
    { label: 'Washing machine', ok: h.washingMachine },
    { label: 'TV', ok: h.tv },
  ]

  const safetyScore = (h.cctv ? 50 : 0) + (h.guard ? 50 : 0)

  return (
    <div className="detail-wrap">
      <Link to="/hostels" className="link-btn">← Back to hostels</Link>

      <div className="detail-card">
        <div className="detail-banner">
          <span className="detail-emoji">{h.emoji}</span>
          <span className="rating">⭐ {average || h.rating}</span>
        </div>

        <div className="detail-body">
          <h1>{h.name}</h1>
          <p className="muted">📍 {h.area} · {h.metro} km from metro</p>

          <p className="hostel-price">Rs {h.price} <span>per month · {h.sharing} sharing</span></p>

          <div className="detail-grid">
            <div className="detail-box">
              <h3>Facilities and safety</h3>
              <ul className="check-list">
                {items.map((i) => (
                  <li key={i.label} className={i.ok ? 'yes' : 'no'}>
                    {i.ok ? '✔' : '✖'} {i.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="detail-box">
              <h3>Good to know</h3>
              <p className="muted">🕙 Curfew: {h.curfew}</p>
              <p className="muted">🍽️ Food: {h.food}</p>
              <p className="muted">🛏️ Room: {h.sharing} sharing</p>
              <p className="muted">🛡️ Safety score: {safetyScore}%</p>
            </div>
          </div>

          <button className="card-btn" onClick={() => navigate('/roommates')}>
            Find roommates for this hostel
          </button>
        </div>
      </div>

      <div className="review-section">
        <div className="review-top">
          <h2>Reviews</h2>
          {average ? (
            <div className="review-avg">
              <strong>{average}</strong>
              <span className="star-line">{stars(average)}</span>
              <span className="muted small">{reviews.length} review(s)</span>
            </div>
          ) : (
            <span className="muted small">No reviews yet. Be the first!</span>
          )}
        </div>

        {user ? (
          <form className="review-form" onSubmit={submitReview}>
            <h3>{myReview ? 'Update your review' : 'Write a review'}</h3>

            <div className="star-pick">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={n <= rating ? 'star-btn on' : 'star-btn'}
                  onClick={() => setRating(n)}
                  aria-label={n + ' star'}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              rows="3"
              maxLength="300"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="How is the food, safety, cleanliness and owner?"
            />

            <button type="submit" className="card-btn">
              {myReview ? 'Update review' : 'Post review'}
            </button>
            {msg && <p className="notice">{msg}</p>}
          </form>
        ) : (
          <p className="muted">
            Please <Link to="/login">login</Link> to write a review.
          </p>
        )}

        <div className="review-list">
          {reviews.map((r) => (
            <div key={r.id} className="review-card">
              <div className="review-head">
                <div className="review-avatar">{(r.name || 'N').charAt(0).toUpperCase()}</div>
                <div>
                  <strong>{r.name}</strong>
                  <div className="star-line">{stars(r.rating)}</div>
                </div>
                {user && r.id === user.uid && (
                  <button type="button" className="link-btn review-remove" onClick={removeReview}>
                    Delete
                  </button>
                )}
              </div>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Details