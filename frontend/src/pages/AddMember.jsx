
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API_BASE_URL from '../api'

function AddMember() {
  const navigate = useNavigate()
  const token = localStorage.getItem('chamaToken')

  const [chamas, setChamas] = useState([])
  const [chama, setChama] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('MEMBER')

  const [loadingChamas, setLoadingChamas] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchChamas = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/chamas/`, {
          headers: {
            'Authorization': `Token ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load chamas.')
        }

        const chamaList = Array.isArray(data) ? data : data.results || []
        setChamas(chamaList)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoadingChamas(false)
      }
    }

    if (token) {
      fetchChamas()
    } else {
      setError('Please log in again.')
      setLoadingChamas(false)
    }
  }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')
    setSubmitting(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/chamas/add-member/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`
          },
          body: JSON.stringify({
            chama: chama,
            email: email,
            role: role
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const errorMessage = Object.values(data)
          .flat()
          .join(' ')

        throw new Error(errorMessage || 'Unable to add member.')
      }

      setMessage(data.message || 'Member added successfully.')
      setEmail('')
      setRole('MEMBER')
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}>
      <nav
        className="navbar navbar-dark px-4 py-3"
        style={{ backgroundColor: '#6D214F' }}
      >
        <Link
          to="/dashboard"
          className="navbar-brand fw-bold fs-4"
        >
          ChamaLoop<span style={{ color: '#F8C8DC' }}>.</span>
        </Link>

        <Link to="/dashboard" className="btn btn-light">
          Dashboard
        </Link>
      </nav>

      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">

            <div
              className="card shadow-sm border-0 p-4 p-md-5"
              style={{ borderRadius: '18px' }}
            >
              <h2
                className="fw-bold mb-2"
                style={{ color: '#6D214F' }}
              >
                Add a Member
              </h2>

              <p style={{ color: '#79566A' }}>
                Add an existing ChamaLoop user to your chama.
              </p>

              {message && (
                <div className="alert alert-success">
                  {message}
                </div>
              )}

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              {loadingChamas ? (
                <p>Loading your chamas...</p>
              ) : chamas.length === 0 ? (
                <div className="alert alert-warning">
                  You have no chamas available.
                </div>
              ) : (
                <form onSubmit={handleSubmit}>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Select Chama
                    </label>

                    <select
                      className="form-select"
                      value={chama}
                      onChange={(e) => setChama(e.target.value)}
                      required
                    >
                      <option value="">Choose a chama</option>

                      {chamas.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Member Email Address
                    </label>

                    <input
                      type="email"
                      className="form-control"
                      placeholder="Enter registered user's email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Member Role
                    </label>

                    <select
                      className="form-select"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      required
                    >
                      <option value="MEMBER">Member</option>
                      <option value="TREASURER">Treasurer</option>
                      <option value="SECRETARY">Secretary</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="btn w-100 text-white py-2 fw-semibold"
                    style={{ backgroundColor: '#6D214F' }}
                    disabled={submitting}
                  >
                    {submitting ? 'Adding Member...' : 'Add Member'}
                  </button>

                </form>
              )}

              <div className="text-center mt-4">
                <Link
                  to="/dashboard"
                  className="text-decoration-none"
                  style={{ color: '#A65D83' }}
                >
                  Back to Dashboard
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default AddMember
