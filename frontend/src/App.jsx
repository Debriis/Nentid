import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage       from './pages/LoginPage'
import RegisterPage    from './pages/RegisterPage'
import DashboardPage   from './pages/DashboardPage'
import AddDocumentPage from './pages/AddDocumentPage'
import ViewDocuments   from './pages/ViewDocuments'

function Guard({ children }) {
  return localStorage.getItem('nx_token') ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/"            element={<Navigate to="/login" replace />} />
      <Route path="/login"       element={<LoginPage />} />
      <Route path="/register"    element={<RegisterPage />} />
      <Route path="/dashboard"   element={<Guard><DashboardPage /></Guard>} />
      <Route path="/documents"   element={<Guard><ViewDocuments /></Guard>} />
      <Route path="/add-document" element={<Guard><AddDocumentPage /></Guard>} />
    </Routes>
  )
}
