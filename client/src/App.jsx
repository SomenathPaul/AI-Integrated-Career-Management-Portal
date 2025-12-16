import React from 'react'
import Welcome from './pages/welcome/welcome.jsx'
import Login from './pages/login/login.jsx'
import Signup from './pages/signup/signup.jsx'
import Dashboard from './pages/dashboard/dashboard.jsx'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";



export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  )
}
