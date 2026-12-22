import { GoogleLogin } from '@react-oauth/google'
import { useNavigate } from 'react-router-dom'
import { endpoints } from '../api/apiConfig'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function GoogleSignInButton({ onError }) {
  const navigate = useNavigate()

  const handleSuccess = async (response) => {
    try {
      const res = await fetch(`${API}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Google sign-in failed')

      localStorage.setItem('token', data.token)

      // Same idea as the normal login: go to your channel if you have one.
      let destination = '/create-workspace'
      try {
        const headers = { Authorization: `Bearer ${data.token}` }
        const meData = await (await fetch(endpoints.me, { headers })).json()
        const myId = (meData.user || meData).id
        const chData = await (await fetch(endpoints.channels, { headers })).json()
        const list = chData.channels || chData
        const mine = Array.isArray(list)
          ? list.find((c) => c.members?.some((m) => m.userId === myId))
          : null
        if (mine) destination = `/channel/${mine.id}`
      } catch {
        // fall back to create-workspace
      }
      navigate(destination)
    } catch (err) {
      onError?.(err.message)
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError?.('Google sign-in failed')}
        theme="outline"
        size="large"
        shape="rectangular"
        text="continue_with"
        width="360"
      />
    </div>
  )
}