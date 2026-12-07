import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import {
  collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, getDoc,
} from 'firebase/firestore'
import { auth, db } from '../firebase'

const quickReplies = [
  'Hi! 👋 Are you also looking for a hostel?',
  'Which area do you prefer?',
  'What is your budget? 💸',
  'Shall we see a hostel together?',
]

function formatTime(ts) {
  if (!ts || !ts.toDate) return ''
  return ts.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function dayLabel(ts) {
  if (!ts || !ts.toDate) return null
  const d = ts.toDate()
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' })
}

function Chat() {
  const { otherId } = useParams()
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [other, setOther] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setReady(true)
    })
    return unsub
  }, [])

  const chatId = user ? [user.uid, otherId].sort().join('_') : null

  useEffect(() => {
    if (!user) return
    getDoc(doc(db, 'profiles', otherId))
      .then((snap) => {
        if (snap.exists()) setOther(snap.data())
      })
      .catch(() => {})
  }, [user, otherId])

  useEffect(() => {
    if (!chatId) return
    const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt'))
    const unsub = onSnapshot(
      q,
      (snap) => setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setError('Could not load chat: ' + err.message)
    )
    return unsub
  }, [chatId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendText = async (value) => {
    const clean = value.trim()
    if (!clean) return
    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        text: clean,
        sender: user.uid,
        createdAt: serverTimestamp(),
      })
    } catch (err) {
      setError('Could not send: ' + err.message)
    }
  }

  const send = (e) => {
    e.preventDefault()
    const value = text
    setText('')
    sendText(value)
  }

  if (!ready) return <div className="search-page"><p className="muted">Loading...</p></div>

  if (!user) {
    return (
      <div className="search-page">
        <p className="muted">Please <Link to="/login">login</Link> to chat.</p>
      </div>
    )
  }

  const otherName = other ? other.name : 'Roommate'

  return (
    <div className="chat-wrap">
      <div className="chat-box">
        <div className="chat-head">
          <Link to="/roommates" className="chat-back">←</Link>
          <div className="chat-avatar">{otherName.charAt(0).toUpperCase()}</div>
          <div className="chat-title">
            <strong>{otherName}</strong>
            <span><i className="chat-dot"></i> Private chat · only you two can read this</span>
          </div>
        </div>

        {other && (
          <div className="chat-info">
            <span className="chip">📍 {other.area}</span>
            <span className="chip">💸 Rs {other.budget}</span>
            <span className="chip">🌙 {other.sleep}</span>
            <span className="chip">🧹 {other.clean}</span>
            <span className="chip">🍽️ {other.food}</span>
          </div>
        )}

        <div className="chat-messages">
          {messages.length === 0 && !error && (
            <div className="chat-empty">
              <div className="chat-empty-icon">👋</div>
              <p>Say hello to {otherName}</p>
              <span>Tap a message to start, or type your own.</span>
              <div className="chat-suggest">
                {quickReplies.map((q) => (
                  <button key={q} type="button" className="suggest-btn" onClick={() => sendText(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => {
            const label = dayLabel(m.createdAt)
            const prev = i > 0 ? dayLabel(messages[i - 1].createdAt) : null
            return (
              <div key={m.id} className="chat-row">
                {label && label !== prev && <div className="chat-day"><span>{label}</span></div>}
                <div className={m.sender === user.uid ? 'bubble me' : 'bubble them'}>
                  <div>{m.text}</div>
                  <small>{formatTime(m.createdAt)}</small>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        {error && <p className="auth-error" style={{ padding: '0 18px' }}>{error}</p>}

        <form className="chat-form" onSubmit={send}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
          />
          <button type="submit" className="chat-send" aria-label="Send">➤</button>
        </form>
      </div>
    </div>
  )
}

export default Chat