
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API_BASE_URL from '../api'

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    const nameParts = formData.fullName.trim().split(/\s+/)

    if (nameParts.length < 2) {
      setError('Please enter your first and last name.')
      return
    }

    const registrationData = {
      username: formData.email.trim(),
      first_name: nameParts[0],
      last_name: nameParts.slice(1).join(' '),
      email: formData.email.trim(),
      phone_number: formData.phone.trim(),
      password: formData.password
    }

    try {
      setLoading(true)

      const response = await fetch(
        `${API_BASE_URL}/api/accounts/register/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(registrationData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const errorMessage = Object.values(data)
          .flat()
          .join(' ')

        setError(errorMessage || 'Registration failed.')
        return
      }

      alert('Account created successfully! Please log in.')
      navigate('/login')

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
          maxWidth: '480px',
          borderRadius: '20px'
        }}
      >
        <div className="text-center mb-4">
          <h2 className="fw-bold" style={{ color: '#6D214F' }}>
            ChamaLoop
          </h2>

          <h4 className="fw-bold mt-3" style={{ color: '#6D214F' }}>
            Create Your Account
          </h4>

          <p style={{ color: '#79566A' }}>
            Join ChamaLoop and manage your chama with ease.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div className="mb-3">
            <label className="form-label fw-semibold">
              Full Name
            </label>
            <input
              type="text"
              name="fullName"
              className="form-control"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">
              Password
            </label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn w-100 fw-bold py-2 text-white"
            style={{
              backgroundColor: '#6D214F',
              borderRadius: '10px'
            }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="text-center mt-4">
          <p className="mb-0" style={{ color: '#79566A' }}>
            Already have an account?{' '}
            <Link
              to="/login"
              className="fw-bold text-decoration-none"
              style={{ color: '#6D214F' }}
            >
              Login
            </Link>
          </p>
        </div>

        <div className="text-center mt-3">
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

export default Register
