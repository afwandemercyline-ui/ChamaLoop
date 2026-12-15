
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API_BASE_URL from '../api'

function AdminDashboard() {
  const token = localStorage.getItem('chamaToken')

  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Token ${token}`,
  }

  const fetchLoans = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_BASE_URL}/api/loans/`, {
        method: 'GET',
        headers,
      })

      if (!response.ok) {
        throw new Error('Unable to load loan applications.')
      }

      const data = await response.json()
      setLoans(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Something went wrong while loading loans.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLoans()
  }, [])

  const reviewLoan = async (loanId, decision) => {
    const action = decision === 'APPROVED' ? 'approve' : 'reject'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this loan application?`
    )

    if (!confirmed) return

    try {
      setProcessingId(loanId)
      setMessage('')
      setError('')

      const response = await fetch(
        `${API_BASE_URL}/api/loans/${loanId}/approve/`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ decision }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to update this loan application.'
        )
      }

      setMessage(data.message || `Loan ${action}d successfully.`)
      await fetchLoans()
    } catch (err) {
      setError(err.message || 'Loan review failed.')
    } finally {
      setProcessingId(null)
    }
  }

  const disburseLoan = async (loanId) => {
    const confirmed = window.confirm(
      'Are you sure you want to disburse this loan?'
    )

    if (!confirmed) return

    try {
      setProcessingId(loanId)
      setMessage('')
      setError('')

      const response = await fetch(
        `${API_BASE_URL}/api/loans/${loanId}/disburse/`,
        {
          method: 'POST',
          headers,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to disburse this loan.'
        )
      }

      setMessage(data.message || 'Loan disbursed successfully.')
      await fetchLoans()
    } catch (err) {
      setError(err.message || 'Loan disbursement failed.')
    } finally {
      setProcessingId(null)
    }
  }

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString('en-KE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  const formatDate = (date) => {
    if (!date) return '—'
    return new Date(date).toLocaleDateString('en-KE')
  }

  const pendingLoans = loans.filter(
    loan => loan.status?.toUpperCase() === 'PENDING'
  )

  const approvedLoans = loans.filter(
    loan => loan.status?.toUpperCase() === 'APPROVED'
  )

  const disbursedLoans = loans.filter(
    loan => loan.status?.toUpperCase() === 'DISBURSED'
  )

  const rejectedLoans = loans.filter(
    loan => loan.status?.toUpperCase() === 'REJECTED'
  )

  const totalLoanAmount = loans.reduce(
    (total, loan) => total + Number(loan.principal_amount || 0),
    0
  )

  const getStatusStyle = (status) => {
    const styles = {
      PENDING: { backgroundColor: '#FFF3CD', color: '#856404' },
      APPROVED: { backgroundColor: '#D1E7DD', color: '#0F5132' },
      REJECTED: { backgroundColor: '#F8D7DA', color: '#842029' },
      DISBURSED: { backgroundColor: '#CFE2FF', color: '#084298' },
      COMPLETED: { backgroundColor: '#E2E3E5', color: '#41464B' },
    }

    return styles[status?.toUpperCase()] || {
      backgroundColor: '#E2E3E5',
      color: '#41464B',
    }
  }

  const menuLinks = [
    { label: 'Admin Dashboard', path: '/admin' },
    { label: 'Loan Applications', path: '/admin/loans' },
    { label: 'Members', path: '/members' },
    { label: 'Reports', path: '/reports' },
    { label: 'Member Dashboard', path: '/dashboard' },
  ]

  return (
    <div
      className="container-fluid py-4"
      style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}
    >
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 style={{ color: '#6D214F', fontWeight: 'bold' }}>
            Admin Dashboard
          </h2>
          <p className="text-muted mb-0">
            Manage ChamaLoop platform activities and loan applications.
          </p>
        </div>

        {/* Main Menu Dropdown */}
        <div className="dropdown">
          <button
            className="btn dropdown-toggle px-4 py-2"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            style={{
              backgroundColor: '#6D214F',
              color: '#FFFFFF',
              borderRadius: '10px',
              fontWeight: '600',
            }}
          >
            Main Menu
          </button>

          {menuOpen && (
            <div
              className="dropdown-menu show shadow border-0 mt-2"
              style={{
                minWidth: '210px',
                borderRadius: '10px',
                backgroundColor: '#FFFFFF',
              }}
            >
              {menuLinks.map((link, index) => (
                <Link
                  key={index}
                  to={link.path}
                  className="dropdown-item py-2"
                  onClick={() => setMenuOpen(false)}
                  style={{ color: '#6D214F' }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm p-3 h-100">
            <p className="text-muted mb-1">Total Applications</p>
            <h3 style={{ color: '#6D214F' }}>{loans.length}</h3>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm p-3 h-100">
            <p className="text-muted mb-1">Pending Applications</p>
            <h3 style={{ color: '#D39E00' }}>{pendingLoans.length}</h3>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm p-3 h-100">
            <p className="text-muted mb-1">Approved Loans</p>
            <h3 style={{ color: '#198754' }}>{approvedLoans.length}</h3>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm p-3 h-100">
            <p className="text-muted mb-1">Disbursed Loans</p>
            <h3 style={{ color: '#0D6EFD' }}>{disbursedLoans.length}</h3>
          </div>
        </div>
      </div>

      {/* Loan Amount Summary */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <p className="text-muted mb-1">Total Loan Amount Requested</p>
        <h3 style={{ color: '#6D214F' }}>
          KES {formatAmount(totalLoanAmount)}
        </h3>
        <small className="text-muted">
          Rejected applications: {rejectedLoans.length}
        </small>
      </div>

      {/* Messages */}
      {message && (
        <div className="alert alert-success alert-dismissible">
          {message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage('')}
          />
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError('')}
          />
        </div>
      )}

      {/* Loan Management */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h4 className="mb-0" style={{ color: '#6D214F' }}>
              Loan Management
            </h4>
            <small className="text-muted">
              Review, approve, reject and disburse loan applications.
            </small>
          </div>

          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={fetchLoans}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="text-center py-5">
              <div
                className="spinner-border"
                style={{ color: '#6D214F' }}
                role="status"
              />
              <p className="text-muted mt-2">
                Loading loan applications...
              </p>
            </div>
          ) : loans.length === 0 ? (
            <div className="text-center py-5">
              <h5 style={{ color: '#6D214F' }}>
                No loan applications found
              </h5>
              <p className="text-muted mb-0">
                Member loan applications will appear here.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Borrower</th>
                    <th>Chama</th>
                    <th>Amount</th>
                    <th>Interest</th>
                    <th>Period</th>
                    <th>Total Repayment</th>
                    <th>Purpose</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loans.map((loan, index) => {
                    const status = loan.status?.toUpperCase()
                    const isProcessing = processingId === loan.id

                    return (
                      <tr key={loan.id}>
                        <td>{index + 1}</td>

                        <td>
                          <strong>
                            {loan.borrower_name || 'Unknown'}
                          </strong>
                        </td>

                        <td>{loan.chama_name || '—'}</td>

                        <td>
                          KES {formatAmount(loan.principal_amount)}
                        </td>

                        <td>{loan.interest_rate ?? '—'}%</td>

                        <td>
                          {loan.repayment_period_months ?? '—'} months
                        </td>

                        <td>
                          KES {formatAmount(loan.total_repayment)}
                        </td>

                        <td style={{ minWidth: '150px' }}>
                          {loan.purpose || '—'}
                        </td>

                        <td>{formatDate(loan.application_date)}</td>

                        <td>
                          <span
                            className="badge rounded-pill px-3 py-2"
                            style={getStatusStyle(status)}
                          >
                            {status || 'UNKNOWN'}
                          </span>
                        </td>

                        <td style={{ minWidth: '170px' }}>
                          {status === 'PENDING' && (
                            <div className="d-flex flex-column gap-2">
                              <button
                                className="btn btn-sm"
                                style={{
                                  backgroundColor: '#39E75F',
                                  color: '#123B1B',
                                  border: 'none',
                                  fontWeight: '600',
                                }}
                                disabled={isProcessing}
                                onClick={() =>
                                  reviewLoan(loan.id, 'APPROVED')
                                }
                              >
                                {isProcessing ? 'Processing...' : 'Approve'}
                              </button>

                              <button
                                className="btn btn-sm"
                                style={{
                                  backgroundColor: '#FF69B4',
                                  color: '#5C1235',
                                  border: 'none',
                                  fontWeight: '600',
                                }}
                                disabled={isProcessing}
                                onClick={() =>
                                  reviewLoan(loan.id, 'REJECTED')
                                }
                              >
                                {isProcessing ? 'Processing...' : 'Reject'}
                              </button>
                            </div>
                          )}

                          {status === 'APPROVED' && (
                            <button
                              className="btn btn-primary btn-sm"
                              disabled={isProcessing}
                              onClick={() => disburseLoan(loan.id)}
                            >
                              {isProcessing ? 'Processing...' : 'Disburse'}
                            </button>
                          )}

                          {status === 'REJECTED' && (
                            <span className="text-muted">
                              Application rejected
                            </span>
                          )}

                          {status === 'DISBURSED' && (
                            <span className="text-primary">
                              Loan disbursed
                            </span>
                          )}

                          {status === 'COMPLETED' && (
                            <span className="text-success">
                              Completed
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="text-center text-muted mt-4">
        <small>ChamaLoop Administration</small>
      </div>
    </div>
  )
}

export default AdminDashboard
