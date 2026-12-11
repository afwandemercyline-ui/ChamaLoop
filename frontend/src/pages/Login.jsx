
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'http://127.0.0.1:8000/api/accounts/login/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: email.trim(),
            password: password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Invalid email or password.')
        return
      }

      // Save authentication details
      localStorage.setItem('chamaToken', data.token)
      localStorage.setItem('chamaUsername', data.username)
      localStorage.setItem('chamaIsStaff', String(data.is_staff))
      localStorage.setItem('chamaIsSuperuser', String(data.is_superuser))

      // Redirect based on account permissions
      if (data.is_staff || data.is_superuser) {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }

    } catch (err) {
      setError('Unable to connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center py-5"
      style={{ backgroundColor: '#FFF5F8' }}
    >
      <div
        className="card border-0 shadow-lg p-4"
        style={{
          width: '100%',
          maxWidth: '450px',
          borderRadius: '20px'
        }}
      >
        <div className="text-center mb-4">
          <h2 className="fw-bold" style={{ color: '#6D214F' }}>
            ChamaLoop
          </h2>

          <h4 className="fw-bold mt-3" style={{ color: '#6D214F' }}>
            Welcome Back!
          </h4>

          <p style={{ color: '#79566A' }}>
            Login to continue managing your chama.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label fw-semibold">
              Email Address
            </label>

            <input
              type="email"
              className="form-control"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">
              Password
            </label>

            <div className="input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="rememberMe"
              />
              <label className="form-check-label" htmlFor="rememberMe">
                Remember me
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="btn w-100 text-white fw-bold py-2"
            style={{
              backgroundColor: '#6D214F',
              borderRadius: '10px'
            }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="text-center mt-4">
          <p style={{ color: '#79566A' }}>
            Don't have an account?{' '}
            <Link
              to="/register"
              className="fw-bold text-decoration-none"
              style={{ color: '#6D214F' }}
            >
              Register
            </Link>
          </p>

          <Link
            to="/"
            className="text-decoration-none small"
            style={{ color: '#79566A' }}
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login
