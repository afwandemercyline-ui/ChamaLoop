```jsx
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import API_BASE_URL from '../api'

function Loans() {
  const token = localStorage.getItem('chamaToken')
  const username = localStorage.getItem('chamaUsername')

  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [period, setPeriod] = useState('')
  const [selectedMembership, setSelectedMembership] = useState('')

  const [memberships, setMemberships] = useState([])
  const [loans, setLoans] = useState([])
  const [chamas, setChamas] = useState([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError('Please log in again.')
        setLoading(false)
        return
      }

      try {
        const [membershipResponse, chamaResponse, loanResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/chamas/members/`, {
              headers: { Authorization: `Token ${token}` }
            }),

            fetch(`${API_BASE_URL}/api/chamas/`, {
              headers: { Authorization: `Token ${token}` }
            }),

            fetch(`${API_BASE_URL}/api/loans/`, {
              headers: { Authorization: `Token ${token}` }
            })
          ])

        const membershipData = await membershipResponse.json()
        const chamaData = await chamaResponse.json()
        const loanData = await loanResponse.json()

        if (!membershipResponse.ok) {
          throw new Error(
            membershipData.detail || 'Unable to load memberships.'
          )
        }

        if (!chamaResponse.ok) {
          throw new Error(chamaData.detail || 'Unable to load chamas.')
        }

        if (!loanResponse.ok) {
          throw new Error(loanData.detail || 'Unable to load loans.')
        }

        const membershipList = Array.isArray(membershipData)
          ? membershipData
          : membershipData.results || []

        const chamaList = Array.isArray(chamaData)
          ? chamaData
          : chamaData.results || []

        const loanList = Array.isArray(loanData)
          ? loanData
          : loanData.results || []

        const myMemberships = membershipList.filter(
          member => member.username === username && member.is_active
        )

        setMemberships(myMemberships)
        setChamas(chamaList)
        setLoans(loanList)

        if (myMemberships.length > 0) {
          setSelectedMembership(String(myMemberships[0].id))
        }

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token, username])

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccessMessage('')

    if (
      !selectedMembership ||
      !amount ||
      Number(amount) <= 0 ||
      !reason.trim() ||
      !period
    ) {
      setError('Please fill in all fields correctly.')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/loans/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`
          },
          body: JSON.stringify({
            borrower: Number(selectedMembership),
            principal_amount: Number(amount),
            repayment_period_months: Number(period),
            purpose: reason.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const errorMessage =
          data.detail ||
          data.interest_rate ||
          data.borrower ||
          data.principal_amount ||
          data.repayment_period_months ||
          data.purpose ||
          'Unable to submit loan application.'

        const message = Array.isArray(errorMessage)
          ? errorMessage.join(' ')
          : typeof errorMessage === 'string'
            ? errorMessage
            : JSON.stringify(errorMessage)

        throw new Error(message)
      }

      setLoans(previousLoans => [data, ...previousLoans])

      setAmount('')
      setReason('')
      setPeriod('')

      setSuccessMessage('Your loan request has been submitted successfully!')

    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const pendingLoans = loans.filter(
    loan => loan.status === 'PENDING'
  ).length

  const totalBorrowed = loans
    .filter(loan => ['APPROVED', 'DISBURSED', 'COMPLETED'].includes(loan.status))
    .reduce(
      (total, loan) => total + Number(loan.principal_amount),
      0
    )

  const outstandingBalance = loans
    .filter(loan => loan.status === 'DISBURSED')
    .reduce(
      (total, loan) => total + Number(loan.total_repayment || 0),
      0
    )

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-warning text-dark',
      APPROVED: 'bg-success',
      REJECTED: 'bg-danger',
      DISBURSED: 'bg-primary',
      COMPLETED: 'bg-secondary'
    }

    return styles[status] || 'bg-secondary'
  }

  const getChamaName = (membership) => {
    const chama = chamas.find(
      item => String(item.id) === String(membership.chama)
    )

    return chama?.name || membership.chama_name || 'My Chama'
  }

  return (
    <div style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}>

      <nav
        className="navbar navbar-dark px-4 shadow-sm"
        style={{ backgroundColor: '#6D214F' }}
      >
        <Link to="/dashboard" className="navbar-brand fw-bold">
          ChamaLoop
        </Link>

        <Link to="/dashboard" className="btn btn-light">
          Back to Dashboard
        </Link>
      </nav>

      <div className="container py-5">

        <h2 className="fw-bold mb-2" style={{ color: '#6D214F' }}>
          My Loans
        </h2>

        <p className="text-muted mb-4">
          Request and monitor your chama loans.
        </p>

        {loading && (
          <p style={{ color: '#79566A' }}>Loading loan information...</p>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success alert-dismissible fade show">
            {successMessage}
            <button
              type="button"
              className="btn-close"
              onClick={() => setSuccessMessage('')}
            ></button>
          </div>
        )}

        <div className="row g-4 mb-4">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted mb-1">Total Borrowed</p>
              <h3 style={{ color: '#6D214F' }}>
                KES {totalBorrowed.toLocaleString('en-KE')}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted mb-1">Outstanding Balance</p>
              <h3 style={{ color: '#6D214F' }}>
                KES {outstandingBalance.toLocaleString('en-KE')}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted mb-1">Pending Requests</p>
              <h3 style={{ color: '#6D214F' }}>{pendingLoans}</h3>
            </div>
          </div>

        </div>

        <div className="card border-0 shadow-sm p-4 mb-4">

          <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
            Request a Loan
          </h4>

          <form onSubmit={handleSubmit}>

            <div className="mb-3">
              <label className="form-label">Select Chama</label>

              <select
                className="form-select"
                value={selectedMembership}
                onChange={(e) => setSelectedMembership(e.target.value)}
                required
              >
                <option value="">Select your chama</option>

                {memberships.map(membership => (
                  <option key={membership.id} value={membership.id}>
                    {getChamaName(membership)}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Loan Amount (KES)</label>

              <input
                type="number"
                className="form-control"
                placeholder="Enter amount"
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Reason for Loan</label>

              <textarea
                className="form-control"
                rows="3"
                placeholder="Explain why you need the loan"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="form-label">Repayment Period</label>

              <select
                className="form-select"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                required
              >
                <option value="">Select repayment period</option>
                <option value="1">1 Month</option>
                <option value="2">2 Months</option>
                <option value="3">3 Months</option>
                <option value="6">6 Months</option>
                <option value="12">12 Months</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn text-white"
              style={{ backgroundColor: '#6D214F' }}
              disabled={submitting || loading || memberships.length === 0}
            >
              {submitting ? 'Submitting...' : 'Submit Loan Request'}
            </button>

            {memberships.length === 0 && !loading && (
              <p className="text-muted mt-3 mb-0">
                You need an active chama membership before applying for a loan.
              </p>
            )}

          </form>
        </div>

        <div className="card border-0 shadow-sm p-4">

          <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
            Loan History
          </h4>

          <div className="table-responsive">

            <table className="table table-hover align-middle">

              <thead>
                <tr>
                  <th>Amount</th>
                  <th>Interest Rate</th>
                  <th>Repayment Period</th>
                  <th>Total Repayment</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loans.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No loan requests yet.
                    </td>
                  </tr>
                ) : (
                  loans.map(loan => (
                    <tr key={loan.id}>
                      <td>
                        KES {Number(loan.principal_amount).toLocaleString('en-KE', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </td>

                      <td>{loan.interest_rate}%</td>

                      <td>{loan.repayment_period_months} Months</td>

                      <td>
                        KES {Number(loan.total_repayment ?? 0).toLocaleString('en-KE', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </td>

                      <td>
                        <span className={`badge ${getStatusBadge(loan.status)}`}>
                          {loan.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>

          </div>

        </div>

      </div>
    </div>
  )
}

export default Loans
```