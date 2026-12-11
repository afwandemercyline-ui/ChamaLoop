
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function AddContribution() {
  const [memberships, setMemberships] = useState([])
  const [loadingMembers, setLoadingMembers] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    membership: '',
    amount: '',
    phone_number: '',
    contribution_type: 'MERRY_GO_ROUND'
  })

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  // Load the logged-in user's chama memberships
  useEffect(() => {
    const fetchMemberships = async () => {
      const token = localStorage.getItem('chamaToken')

      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/chamas/members/',
          {
            headers: {
              Authorization: `Token ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.detail || 'Could not load your chama memberships.'
          )
        }

        setMemberships(
          Array.isArray(data) ? data : data.results || []
        )
      } catch (error) {
        setMessage(error.message)
        setMessageType('danger')
      } finally {
        setLoadingMembers(false)
      }
    }

    fetchMemberships()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setSubmitting(true)

    const token = localStorage.getItem('chamaToken')

    try {
      if (!token) {
        throw new Error('Please log in before making a contribution.')
      }

      if (!formData.membership) {
        throw new Error('Please select your chama membership.')
      }

      const response = await fetch(
        'http://127.0.0.1:8000/api/contributions/mpesa/stk-push/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`
          },
          body: JSON.stringify({
            membership: Number(formData.membership),
            amount: Number(formData.amount),
            phone_number: formData.phone_number,
            contribution_type: formData.contribution_type
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          'Could not initiate M-Pesa payment.'
        )
      }

      setMessage(
        'STK Push initiated successfully! Check your phone and enter your M-Pesa PIN to complete the payment.'
      )

      setMessageType('success')

      setFormData({
        membership: '',
        amount: '',
        phone_number: '',
        contribution_type: 'MERRY_GO_ROUND'
      })

    } catch (error) {
      setMessage(error.message)
      setMessageType('danger')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="min-vh-100 py-5"
      style={{ backgroundColor: '#FFF5F8' }}
    >
      <div className="container">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold" style={{ color: '#6D214F' }}>
            Add Contribution
          </h2>

          <Link
            to="/dashboard"
            className="btn text-white"
            style={{ backgroundColor: '#6D214F' }}
          >
            Back to Dashboard
          </Link>
        </div>

        <div
          className="card border-0 shadow-sm p-4 mx-auto"
          style={{
            maxWidth: '650px',
            borderRadius: '18px'
          }}
        >

          <h5 className="fw-bold mb-4" style={{ color: '#6D214F' }}>
            Contribution Details
          </h5>

          {message && (
            <div className={`alert alert-${messageType}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Chama Membership
              </label>

              <select
                name="membership"
                className="form-select"
                value={formData.membership}
                onChange={handleChange}
                required
                disabled={loadingMembers || memberships.length === 0}
              >
                <option value="">
                  {loadingMembers
                    ? 'Loading memberships...'
                    : 'Select your chama'}
                </option>

                {memberships.map((membership) => (
                  <option
                    key={membership.id}
                    value={membership.id}
                  >
                    {membership.chama_name} - {membership.username}
                  </option>
                ))}
              </select>

              {!loadingMembers && memberships.length === 0 && (
                <small className="text-danger">
                  No chama memberships found for your account.
                </small>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                M-Pesa Phone Number
              </label>

              <input
                type="tel"
                name="phone_number"
                className="form-control"
                placeholder="e.g. 0712345678"
                value={formData.phone_number}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Contribution Amount (KSh)
              </label>

              <input
                type="number"
                name="amount"
                className="form-control"
                placeholder="Enter amount"
                min="1"
                step="1"
                value={formData.amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">
                Contribution Type
              </label>

              <select
                name="contribution_type"
                className="form-select"
                value={formData.contribution_type}
                onChange={handleChange}
                required
              >
                <option value="MERRY_GO_ROUND">
                  Mary Go Round
                </option>

                <option value="TABLE_BANKING">
                  Table Banking
                </option>

                <option value="REGULAR">
                  Regular Savings
                </option>
              </select>
            </div>

            <button
              type="submit"
              className="btn w-100 text-white fw-bold py-2"
              style={{
                backgroundColor: '#6D214F',
                borderRadius: '10px'
              }}
              disabled={submitting || loadingMembers}
            >
              {submitting
                ? 'Sending Payment Request...'
                : 'Pay with M-Pesa'}
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}

export default AddContribution
