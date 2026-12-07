import { Link } from 'react-router-dom'

const features = [
  { icon: '🔍', title: 'Smart hostel search', text: 'Filter by area, budget, sharing type, AC, washing machine and TV in one place.' },
  { icon: '🛡️', title: 'Safety first', text: 'See CCTV, security guard and curfew timings before you decide.' },
  { icon: '🤝', title: 'Roommate matching', text: 'Get matched by area, budget, sleep time, cleanliness and food habits.' },
  { icon: '💬', title: 'Private chat', text: 'Say hello to your match in a private chat that only the two of you can read.' },
  { icon: '🚇', title: 'Metro distance', text: 'Know how far each hostel is from the metro, so your daily travel is easy.' },
  { icon: '🌸', title: 'Women only', text: 'Built for women moving to a new city, with consent based profiles.' },
]

const steps = [
  { n: '1', title: 'Create your account', text: 'Sign up in a minute with your email.' },
  { n: '2', title: 'Find your hostel', text: 'Use filters to see hostels that fit your budget and needs.' },
  { n: '3', title: 'Meet your roommate', text: 'Save your profile, see your match percentage, and start chatting.' },
]

const areas = ['Ameerpet', 'Madhapur', 'Gachibowli', 'Kukatpally', 'Hitech City']

function Landing() {
  return (
    <div className="lp">
      <section className="lp-hero">
        <div className="lp-glow lp-glow-1"></div>
        <div className="lp-glow lp-glow-2"></div>

        <div className="lp-hero-text">
          <span className="lp-pill">✨ New to Hyderabad? Start here</span>
          <h1>
            Find your <span className="lp-grad">safe hostel</span><br />
            and the <span className="lp-grad">right roommate</span>
          </h1>
          <p>
            NestMate helps women moving to Hyderabad for work find trusted hostels,
            compare facilities, and meet roommates who match their lifestyle.
          </p>
          <div className="lp-actions">
            <Link to="/signup" className="lp-btn lp-btn-main">Get started free</Link>
            <Link to="/hostels" className="lp-btn lp-btn-ghost">Browse hostels →</Link>
          </div>
          <div className="lp-stats">
            <div><strong>5+</strong><span>Areas covered</span></div>
            <div><strong>100%</strong><span>Women only</span></div>
            <div><strong>Free</strong><span>To use</span></div>
          </div>
        </div>

        <div className="lp-hero-visual">
          <div className="lp-float-card lp-fc-1">
            <div className="lp-fc-top">
              <span>👑</span>
              <b>Royal Women PG</b>
            </div>
            <p>📍 Hitech City · 0.6 km from metro</p>
            <div className="lp-fc-row">
              <strong>Rs 9500</strong>
              <em>⭐ 4.7</em>
            </div>
            <div className="lp-tags">
              <i>AC</i><i>CCTV</i><i>Guard</i>
            </div>
          </div>

          <div className="lp-float-card lp-fc-2">
            <div className="lp-fc-top">
              <span>🤝</span>
              <b>Roommate match</b>
            </div>
            <div className="lp-match">92%</div>
            <p>Same area · Similar budget · Early sleeper</p>
          </div>

          <div className="lp-float-card lp-fc-3">
            <p>💬 "Hi! Are you also looking in Madhapur?"</p>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <h2>Everything you need in one place</h2>
        <p className="lp-sub">Searching for a hostel in a new city is stressful. We made it simple.</p>
        <div className="lp-grid">
          {features.map((f) => (
            <div key={f.title} className="lp-card">
              <div className="lp-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section">
        <h2>How it works</h2>
        <p className="lp-sub">Three easy steps from "I don't know anyone" to "I found my place".</p>
        <div className="lp-steps">
          {steps.map((s) => (
            <div key={s.n} className="lp-step">
              <div className="lp-num">{s.n}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section">
        <h2>Popular areas in Hyderabad</h2>
        <p className="lp-sub">Close to IT parks, metro stations and food.</p>
        <div className="lp-areas">
          {areas.map((a) => (
            <Link key={a} to="/hostels" className="lp-area">📍 {a}</Link>
          ))}
        </div>
      </section>

      <section className="lp-cta">
        <h2>Ready to find your new home?</h2>
        <p>Join NestMate and start your Hyderabad journey with confidence.</p>
        <Link to="/signup" className="lp-btn lp-btn-main">Create free account</Link>
      </section>

      <footer className="lp-footer">
        <b className="lp-grad">NestMate</b>
        <span>Made with ❤️ in Hyderabad for women who are starting new journeys.</span>
      </footer>
    </div>
  )
}

export default Landing