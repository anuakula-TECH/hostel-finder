import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'

const places = [
  { key: 'madhapur', words: ['madhapur'] },
  { key: 'hitech city', words: ['hitech', 'hitec', 'hi-tech', 'hi tech'] },
  { key: 'gachibowli', words: ['gachibowli'] },
  { key: 'kondapur', words: ['kondapur'] },
  { key: 'financial district', words: ['financial district', 'nanakaramguda'] },
  { key: 'narsingi', words: ['narsingi'] },
  { key: 'aziznagar', words: ['aziznagar'] },
  { key: 'kukatpally', words: ['kukatpally', 'kphb'] },
  { key: 'miyapur', words: ['miyapur'] },
  { key: 'nizampet', words: ['nizampet'] },
  { key: 'ameerpet', words: ['ameerpet'] },
  { key: 'sr nagar', words: ['sr nagar'] },
  { key: 'begumpet', words: ['begumpet'] },
  { key: 'banjara hills', words: ['banjara'] },
  { key: 'jubilee hills', words: ['jubilee'] },
  { key: 'mehdipatnam', words: ['mehdipatnam'] },
  { key: 'secunderabad', words: ['secunderabad'] },
  { key: 'himayatnagar', words: ['himayatnagar'] },
  { key: 'dilsukhnagar', words: ['dilsukhnagar'] },
  { key: 'lb nagar', words: ['lb nagar'] },
  { key: 'uppal', words: ['uppal'] },
]

const examples = [
  'Double sharing in Madhapur under 7000 with AC',
  'Cheapest hostel in Kukatpally',
  'Single room near Gachibowli with CCTV',
]

const helpText =
  'I can find hostels for you. Tell me the area, your budget, the sharing type, and any facilities. ' +
  'For example: "Double sharing in Madhapur under 7000 with AC".'

const safetyText =
  'Before you choose any hostel, check these: 1) CCTV at the entrance and corridors, ' +
  '2) a security guard day and night, 3) the hostel is registered with the local police, ' +
  '4) clear rules for visitors and curfew, 5) a fire exit and fire safety equipment. ' +
  'Visit in daytime with a friend, and talk to women who already live there.'

function parse(text) {
  const t = text.toLowerCase()
  const areas = places
    .filter((p) => p.words.some((w) => t.includes(w)))
    .map((p) => p.key)

  let budget = null
  for (const m of t.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(k|thousand)?/g)) {
    let n = parseFloat(m[1].replace(/,/g, ''))
    if (m[2]) n = n * 1000
    if (n >= 1000 && n <= 100000) {
      budget = n
      break
    }
  }

  let sharing = null
  if (/\b(single|alone|private|own room)\b/.test(t)) sharing = 'Single'
  else if (/\b(double|2 sharing|two sharing)\b/.test(t)) sharing = 'Double'
  else if (/\b(triple|3 sharing|three sharing)\b/.test(t)) sharing = 'Triple'

  return {
    areas,
    budget,
    sharing,
    ac: (/\bac\b|air condition/.test(t)) && !/non[- ]?ac/.test(t),
    washing: /washing/.test(t),
    tv: /\btv\b|television/.test(t),
    cctv: /cctv|camera/.test(t),
    guard: /guard|security/.test(t),
    nonveg: /non[- ]?veg/.test(t),
    sort: /cheap|lowest|low price|affordable/.test(t)
      ? 'price'
      : /metro|station/.test(t)
      ? 'metro'
      : 'rating',
  }
}

function bot(text, results) {
  return { from: 'bot', text, results: results || [] }
}

function answer(q, hostels) {
  const t = q.toLowerCase()
  const c = parse(q)
  const anything =
    c.areas.length || c.budget || c.sharing || c.ac || c.washing || c.tv ||
    c.cctv || c.guard || c.nonveg

  if (!anything) {
    if (/safe|safety|secure/.test(t)) return bot(safetyText)
    if (/thank/.test(t)) return bot('You are welcome! Ask me anything about hostels in Hyderabad.')
    if (/^(hi|hello|hey|hii|namaste)\b/.test(t)) {
      return bot('Hello! 👋 Tell me the area, budget and facilities you want, and I will find hostels for you.')
    }
    return bot(helpText)
  }

  if (hostels.length === 0) {
    return bot('The hostel list is empty or still loading. Please try again in a moment.')
  }

  const matches = hostels
    .filter((h) => {
      const area = (h.area || '').toLowerCase()
      if (c.areas.length && !c.areas.some((k) => area.includes(k))) return false
      if (c.budget && h.price > c.budget) return false
      if (c.sharing && h.sharing !== c.sharing) return false
      if (c.ac && !h.ac) return false
      if (c.washing && !h.washingMachine) return false
      if (c.tv && !h.tv) return false
      if (c.cctv && !h.cctv) return false
      if (c.guard && !h.guard) return false
      if (c.nonveg && !(h.food || '').includes('Non-veg')) return false
      return true
    })
    .sort((a, b) => {
      if (c.sort === 'price') return a.price - b.price
      if (c.sort === 'metro') return a.metro - b.metro
      return (b.rating || 0) - (a.rating || 0)
    })

  const parts = []
  if (c.areas.length) parts.push('in ' + c.areas.join(', '))
  if (c.budget) parts.push('under Rs ' + c.budget)
  if (c.sharing) parts.push(c.sharing.toLowerCase() + ' sharing')
  const extras = []
  if (c.ac) extras.push('AC')
  if (c.washing) extras.push('washing machine')
  if (c.tv) extras.push('TV')
  if (c.cctv) extras.push('CCTV')
  if (c.guard) extras.push('a security guard')
  if (c.nonveg) extras.push('non-veg food')
  if (extras.length) parts.push('with ' + extras.join(', '))
  const what = parts.join(' ')

  if (matches.length === 0) {
    return bot(
      'I could not find a hostel ' + what + '. Try a higher budget, another area, or fewer facilities. ' +
        'You can also open "Near me" to see more hostels on the map.'
    )
  }

  const top = matches.slice(0, 5)
  return bot(
    'I found ' + matches.length + ' hostel(s) ' + what + '. Here ' +
      (top.length === 1 ? 'is the best one:' : 'are the top ' + top.length + ':'),
    top
  )
}

function Assistant() {
  const navigate = useNavigate()
  const [hostels, setHostels] = useState([])
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([
    bot('Hi! I am the NestMate assistant. 👋 Tell me what you need and I will find hostels from our list. ' +
      'For example: "Double sharing in Madhapur under 7000 with AC".'),
  ])
  const bottomRef = useRef(null)

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, 'hostels'))
        setHostels(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      } catch (err) {
        setMessages((m) => [...m, bot('I could not load the hostels: ' + err.message)])
      }
    }
    load()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const ask = (raw) => {
    const q = raw.trim()
    if (!q) return
    setMessages((m) => [...m, { from: 'me', text: q, results: [] }, answer(q, hostels)])
    setText('')
  }

  const submit = (e) => {
    e.preventDefault()
    ask(text)
  }

  return (
    <div className="chat-wrap">
      <div className="chat-box">
        <div className="chat-head">
          <div className="chat-avatar">✨</div>
          <div className="chat-title">
            <strong>NestMate Assistant</strong>
            <span><i className="chat-dot"></i> Free smart search · type what you need</span>
          </div>
        </div>

        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={m.from === 'me' ? 'bubble me' : 'bubble them wide'}>
              <div>{m.text}</div>

              {m.results.map((h) => (
                <div key={h.id} className="assist-card">
                  <strong>{h.name}</strong>
                  <div className="muted small">
                    📍 {h.area} · Rs {h.price} · {h.sharing} sharing
                  </div>
                  <div className="assist-tags">
                    {h.ac && <span className="chip">AC</span>}
                    {h.cctv && <span className="chip">CCTV</span>}
                    {h.guard && <span className="chip">Guard</span>}
                    {h.verified === false && <span className="dir-tag">Not verified yet</span>}
                  </div>
                  <button type="button" className="link-btn" onClick={() => navigate('/hostel/' + h.id)}>
                    View details →
                  </button>
                </div>
              ))}
            </div>
          ))}

          {messages.length === 1 && (
            <div className="chat-suggest">
              {examples.map((ex) => (
                <button key={ex} type="button" className="suggest-btn" onClick={() => ask(ex)}>
                  {ex}
                </button>
              ))}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <form className="chat-form" onSubmit={submit}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ask for a hostel..."
          />
          <button type="submit" className="chat-send" aria-label="Send">➤</button>
        </form>
      </div>
    </div>
  )
}

export default Assistant