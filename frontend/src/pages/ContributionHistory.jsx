
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function ContributionHistory() {
  const [contributions, setContributions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('chamaToken')

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        const response = await fetch(
          'https://chamaloop-backend.onrender.com/api/contributions/',
          {
            headers: {
              Authorization: `Token ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error('Failed to load contributions.')
        }

        const data = await response.json()
        setContributions(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchContributions()
    } else {
      setError('Please log in to view your contributions.')
      setLoading(false)
    }
  }, [token])

  const totalContributions = contributions.reduce(
    (total, contribution) =>
      total + Number(contribution.amount || 0),
    0
  )

  return (
    <div className="min-vh-100 py-5" style={{ backgroundColor: '#FFF5F8' }}>
      <div className="container">

        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div>
            <h2 className="fw-bold" style={{ color: '#6D214F' }}>
              Contribution History
            </h2>
            <p style={{ color: '#79566A' }}>
              View and track all your chama contributions.
            </p>
          </div>

          <div className="d-flex gap-2">
            <Link to="/add-contribution" className="btn text-white"
              style={{ backgroundColor: '#6D214F' }}>
              Add Contribution
            </Link>

            <Link to="/dashboard" className="btn btn-outline-secondary">
              Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4 h-100"
              style={{ borderRadius: '15px' }}>
              <h6 style={{ color: '#79566A' }}>Total Contributions</h6>
              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                KSh {totalContributions.toLocaleString('en-KE', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </h3>
              <small className="text-muted">All recorded payment statuses</small>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4 h-100"
              style={{ borderRadius: '15px' }}>
              <h6 style={{ color: '#79566A' }}>Number of Contributions</h6>
              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                {contributions.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm p-4"
          style={{ borderRadius: '15px' }}>
          <h5 className="fw-bold mb-4" style={{ color: '#6D214F' }}>
            All Contributions
          </h5>

          {loading ? (
            <p className="text-center py-4">Loading contributions...</p>
          ) : contributions.length === 0 ? (
            <div className="text-center py-5">
              <h5 style={{ color: '#6D214F' }}>No Contributions Yet</h5>
              <p style={{ color: '#79566A' }}>
                Your recorded contributions will appear here.
              </p>
              <Link to="/add-contribution" className="btn text-white"
                style={{ backgroundColor: '#6D214F' }}>
                Record Your First Contribution
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Member Name</th>
                    <th>Chama</th>
                    <th>Amount (KSh)</th>
                    <th>Type</th>
                    <th>Payment Method</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {contributions.map((contribution, index) => (
                    <tr key={contribution.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{contribution.member_name}</td>
                      <td>{contribution.chama_name}</td>
                      <td>
                        {Number(contribution.amount).toLocaleString('en-KE', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </td>
                      <td>{contribution.contribution_type}</td>
                      <td>{contribution.payment_method}</td>
                      <td>{contribution.payment_date}</td>
                      <td>
                        <span className={`badge ${
                          contribution.status === 'confirmed'
                            ? 'bg-success'
                            : contribution.status === 'rejected'
                              ? 'bg-danger'
                              : 'bg-warning text-dark'
                        }`}>
                          {contribution.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default ContributionHistory
