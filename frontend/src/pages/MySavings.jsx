
import { Link } from 'react-router-dom'

function MySavings() {
  return (
    <div style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}>

      {/* Navbar */}
      <nav
        className="navbar navbar-dark px-4 py-3"
        style={{ backgroundColor: '#6D214F' }}
      >
        <Link
          to="/dashboard"
          className="navbar-brand fw-bold"
          style={{ textDecoration: 'none' }}
        >
          ChamaLoop
        </Link>

        <Link to="/dashboard" className="btn btn-light">
          Back to Dashboard
        </Link>
      </nav>

      <div className="container py-5">

        {/* Page Heading */}
        <h2 className="fw-bold" style={{ color: '#6D214F' }}>
          My Savings
        </h2>

        <p style={{ color: '#79566A' }}>
          Keep track of your chama savings and contributions.
        </p>

        {/* Summary Cards */}
        <div className="row g-4 mt-3">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p style={{ color: '#79566A' }}>Total Savings</p>
              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                KSh 0.00
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p style={{ color: '#79566A' }}>Monthly Contributions</p>
              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                KSh 0.00
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p style={{ color: '#79566A' }}>Number of Contributions</p>
              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                0
              </h3>
            </div>
          </div>

        </div>

        {/* Contributions Table */}
        <div className="card border-0 shadow-sm mt-5 p-4">

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold" style={{ color: '#6D214F' }}>
              Savings History
            </h5>

            <button
              className="btn text-white"
              style={{ backgroundColor: '#6D214F' }}
            >
              + Add Contribution
            </button>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td colSpan="4" className="text-center py-4">
                    No savings records available yet.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>

      </div>
    </div>
  )
}

export default MySavings
