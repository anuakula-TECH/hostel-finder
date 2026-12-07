import { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase'
import Landing from './pages/Landing'
import Signup from './pages/Signup'
import Login from './pages/Login'
import Hostels from './pages/Hostels'
import Directory from './pages/Directory'
import Details from './pages/Details'
import Saved from './pages/Saved'
import AddHostel from './pages/AddHostel'
import Assistant from './pages/Assistant'
import Roommates from './pages/Roommates'
import Chat from './pages/Chat'

function App() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })
    return unsubscribe
  }, [])

  const handleLogout = async () => {
    await signOut(auth)
    navigate('/')
  }

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="logo">NestMate</Link>
        <div className="nav-links">
          <Link to="/hostels" className="nav-link">Find Hostels</Link>
          <Link to="/assistant" className="nav-link">Assistant ✨</Link>
          <Link to="/directory" className="nav-link">Near me</Link>
          <Link to="/add-hostel" className="nav-link">Add hostel</Link>
          <Link to="/saved" className="nav-link">Saved ♥</Link>
          <Link to="/roommates" className="nav-link">Roommates</Link>
          {user ? (
            <>
              <span className="nav-link">Hi, {user.displayName || user.email}</span>
              <button className="nav-btn filled" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn outline">Login</Link>
              <Link to="/signup" className="nav-btn filled">Sign up</Link>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/hostels" element={<Hostels />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/directory" element={<Directory />} />
        <Route path="/hostel/:id" element={<Details />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/add-hostel" element={<AddHostel />} />
        <Route path="/roommates" element={<Roommates />} />
        <Route path="/chat/:otherId" element={<Chat />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </>
  )
}

export default App