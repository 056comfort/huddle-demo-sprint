// src/pages/VerifyEmail.jsx
import './Login.css'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { endpoints } from '../api/apiConfig'
import HuddleLogo from '../components/HuddleLogo'

function VerifyEmail() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [status, setStatus] = useState(token ? 'loading' : 'error')
  const [message, setMessage] = useState(
    token ? '' : 'This verification link is missing its token.'
  )
  const ranRef = useRef(false)

  useEffect(() => {
    // Run once only: React dev mode runs effects twice, and the token is single-use.
    if (!token || ranRef.current) return
    ranRef.current = true

    const verify = async () => {
      try {
        const res = await fetch(
          `${endpoints.verifyEmail}?token=${encodeURIComponent(token)}`
        )
        const data = await res.json().catch(() => ({}))

        if (res.ok) {
          setStatus('success')
          setMessage(data.message || 'Your email has been verified.')
        } else {
          setStatus('error')
          setMessage(data.message || data.error || 'Verification failed.')
        }
      } catch (err) {
        console.error(err)
        setStatus('error')
        setMessage('Cannot reach server. Please try again.')
      }
    }

    verify()
  }, [token])

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
          <HuddleLogo />
        </div>

        <div className="auth-header">
          <h2>Verify your email</h2>
          {status === 'loading' && <p>Verifying your email…</p>}
        </div>

        {status === 'success' && <div className="auth-success">{message}</div>}
        {status === 'error' && <div className="auth-error">{message}</div>}

        {status !== 'loading' && (
          <Link
            to="/login"
            className="auth-button"
            style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}
          >
            Go to login
          </Link>
        )}
      </div>
    </div>
  )
}

export default VerifyEmail