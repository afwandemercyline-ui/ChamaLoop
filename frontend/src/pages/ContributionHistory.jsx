
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function ContributionHistory() {
  const [contributions, setContributions] = useState([])

  useEffect(() => {
    const savedContributions = JSON.parse(
      localStorage.getItem('chamaContributions') || '[]'
    )

    setContributions(savedContributions)
  }, [])

  const totalContributions = contributions.reduce(
    (total, contribution) => total + Number(contribution.amount),
    0
  )

  return (
    <div
      className="min-vh-100 py-5"
      style={{ backgroundColor: '#FFF5F8' }}
    >
      <div className="container">

        {/* HEADER */}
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
            <Link
              to="/add-contribution"
              className="btn text-white"
              style={{ backgroundColor: '#6D214F' }}
            >
              Add Contribution
            </Link>

            <Link
              to="/dashboard"
              className="btn btn-outline-secondary"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="row g-3 mb-4">

          <div className="col-md-6">
            <div
              className="card border-0 shadow-sm p-4 h-100"
              style={{ borderRadius: '15px' }}
            >
              <h6 style={{ color: '#79566A' }}>
                Total Contributions
              </h6>

              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                KSh {totalContributions.toLocaleString('en-KE', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </h3>
            </div>
          </div>

          <div className="col-md-6">
            <div
              className="card border-0 shadow-sm p-4 h-100"
              style={{ borderRadius: '15px' }}
            >
              <h6 style={{ color: '#79566A' }}>
                Number of Contributions
              </h6>

              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                {contributions.length}
              </h3>
            </div>
          </div>

        </div>

        {/* CONTRIBUTION TABLE */}
        <div
          className="card border-0 shadow-sm p-4"
          style={{ borderRadius: '15px' }}
        >
          <h5 className="fw-bold mb-4" style={{ color: '#6D214F' }}>
            All Contributions
          </h5>

          {contributions.length === 0 ? (
            <div className="text-center py-5">
              <h5 style={{ color: '#6D214F' }}>
                No Contributions Yet
              </h5>

              <p style={{ color: '#79566A' }}>
                Your recorded contributions will appear here.
              </p>

              <Link
                to="/add-contribution"
                className="btn text-white"
                style={{ backgroundColor: '#6D214F' }}
              >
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
                    <th>Amount (KSh)</th>
                    <th>Contribution Type</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {contributions.map((contribution, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>

                      <td className="fw-semibold">
                        {contribution.memberName}
                      </td>

                      <td>
                        {Number(contribution.amount).toLocaleString('en-KE', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </td>

                      <td>
                        <span
                          className="badge rounded-pill"
                          style={{
                            backgroundColor: '#F8C8DC',
                            color: '#6D214F'
                          }}
                        >
                          {contribution.contributionType}
                        </span>
                      </td>

                      <td>{contribution.contributionDate}</td>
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
