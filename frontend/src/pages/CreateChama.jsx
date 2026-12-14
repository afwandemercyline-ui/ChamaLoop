
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import API_BASE_URL from '../api'

function CreateChama() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    operating_model: 'SAVINGS',
    contribution_amount: '',
    contribution_frequency: 'MONTHLY'
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const token = localStorage.getItem('chamaToken')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/chamas/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`
          },
          body: JSON.stringify({
            ...formData,
            contribution_amount: Number(formData.contribution_amount)
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setError(
          typeof data === 'object'
            ? Object.values(data).flat().join(' ')
            : 'Unable to create chama.'
        )
        return
      }

      alert('Your chama has been created successfully!')
      navigate('/dashboard')

    } catch (err) {
      setError('Unable to connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-vh-100 py-5"
      style={{ backgroundColor: '#FFF5F8' }}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-7">

            <div className="mb-4">
              <Link
                to="/dashboard"
                className="text-decoration-none"
                style={{ color: '#6D214F' }}
              >
                Back to Dashboard
              </Link>
            </div>

            <div
              className="card border-0 shadow-sm rounded-4"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <div className="card-body p-4 p-md-5">

                <h2
                  className="fw-bold mb-2"
                  style={{ color: '#6D214F' }}
                >
                  Create Your Chama
                </h2>

                <p className="text-muted mb-4">
                  Start a savings group and grow together.
                </p>

                {error && (
                  <div className="alert alert-danger">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Chama Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      placeholder="Enter your chama name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Description
                    </label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows="3"
                      placeholder="Tell us about your chama"
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Operating Model
                    </label>
                    <select
                      name="operating_model"
                      className="form-select"
                      value={formData.operating_model}
                      onChange={handleChange}
                    >
                      <option value="SAVINGS">Ordinary Savings</option>
                      <option value="MERRY_GO_ROUND">Merry-Go-Round</option>
                      <option value="TABLE_BANKING">Table Banking</option>
                      <option value="COMBINED">Combined Model</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Regular Contribution Amount (KES)
                    </label>
                    <input
                      type="number"
                      name="contribution_amount"
                      className="form-control"
                      placeholder="e.g. 1000"
                      min="0"
                      step="0.01"
                      value={formData.contribution_amount}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Contribution Frequency
                    </label>
                    <select
                      name="contribution_frequency"
                      className="form-select"
                      value={formData.contribution_frequency}
                      onChange={handleChange}
                    >
                      <option value="WEEKLY">Weekly</option>
                      <option value="MONTHLY">Monthly</option>
                      <option value="QUARTERLY">Quarterly</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="btn w-100 py-2 fw-semibold text-white"
                    style={{ backgroundColor: '#6D214F' }}
                    disabled={loading}
                  >
                    {loading ? 'Creating Chama...' : 'Create Chama'}
                  </button>

                </form>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateChama
