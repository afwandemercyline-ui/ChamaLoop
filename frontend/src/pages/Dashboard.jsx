
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

function Dashboard() {
  const navigate = useNavigate()

  const username = localStorage.getItem('chamaUsername') || 'Member'
  const token = localStorage.getItem('chamaToken')

  const [contributions, setContributions] = useState([])
  const [totalContributions, setTotalContributions] = useState(0)

  // Chama data from Django
  const [chamas, setChamas] = useState([])
  const [chamasLoading, setChamasLoading] = useState(true)
  const [chamasError, setChamasError] = useState('')

  const handleLogout = () => {
    localStorage.removeItem('chamaToken')
    localStorage.removeItem('chamaUsername')
    localStorage.removeItem('chamaIsStaff')
    localStorage.removeItem('chamaIsSuperuser')

    navigate('/login')
  }

  useEffect(() => {
    // Load existing contribution records
    const savedContributions = JSON.parse(
      localStorage.getItem('chamaContributions') || '[]'
    )

    const total = savedContributions.reduce(
      (sum, contribution) => sum + Number(contribution.amount || 0),
      0
    )

    setContributions(savedContributions)
    setTotalContributions(total)

    // Fetch the user's chamas from Django
    const fetchChamas = async () => {
      if (!token) {
        setChamasError('Please log in again to view your chamas.')
        setChamasLoading(false)
        return
      }

      try {
        const response = await fetch('http://127.0.0.1:8000/api/chamas/', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.detail || 'Unable to load your chamas.'
          )
        }

        setChamas(Array.isArray(data) ? data : data.results || [])
        setChamasError('')
      } catch (error) {
        setChamasError(
          error.message || 'Unable to connect to the server.'
        )
      } finally {
        setChamasLoading(false)
      }
    }

    fetchChamas()
  }, [token])

  const formatCurrency = (amount) => {
    return Number(amount).toLocaleString('en-KE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const menuLinkStyle = {
    color: '#79566A',
    textDecoration: 'none',
    fontWeight: '500'
  }

  const cardStyle = {
    borderRadius: '15px',
    border: 'none'
  }

  const formatOperatingModel = (model) => {
    const models = {
      SAVINGS: 'Ordinary Savings',
      MERRY_GO_ROUND: 'Merry-Go-Round',
      TABLE_BANKING: 'Table Banking',
      COMBINED: 'Combined Model'
    }

    return models[model] || model
  }

  return (
    <div style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}>

      {/* NAVBAR */}
      <nav
        className="navbar navbar-expand-lg navbar-dark px-4 py-3 shadow-sm"
        style={{ backgroundColor: '#6D214F' }}
      >
        <Link to="/dashboard" className="navbar-brand fw-bold fs-4">
          ChamaLoop<span style={{ color: '#F8C8DC' }}>.</span>
        </Link>

        <div className="ms-auto d-flex align-items-center gap-3">
          <span className="text-white d-none d-md-inline">
            Welcome, {username}
          </span>

          <button
            className="btn btn-light fw-semibold"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="container-fluid py-4">
        <div className="row g-4">

          {/* SIDEBAR */}
          <div className="col-md-3 col-lg-2">
            <div className="card shadow-sm p-3" style={cardStyle}>
              <h5
                className="fw-bold mb-4"
                style={{ color: '#6D214F' }}
              >
                Main Menu
              </h5>

              <div className="d-grid gap-3">
                <Link
                  to="/dashboard"
                  className="fw-bold text-decoration-none"
                  style={{ color: '#6D214F' }}
                >
                  Dashboard
                </Link>

                {/* ADMIN DASHBOARD LINK - Only visible to admins */}
                {(
                  localStorage.getItem('chamaIsStaff') === 'true' ||
                  localStorage.getItem('chamaIsSuperuser') === 'true'
                ) && (
                  <Link to="/admin" style={menuLinkStyle}>
                    Admin Dashboard
                  </Link>
                )}

                <Link to="/savings" style={menuLinkStyle}>
                  My Savings
                </Link>

                <Link to="/contribution-history" style={menuLinkStyle}>
                  Contributions
                </Link>

                <Link to="/loans" style={menuLinkStyle}>
                  Loans
                </Link>

                <Link to="/mary-go-round" style={menuLinkStyle}>
                 Mary Go Round
                 </Link>

                 <Link to="/table-banking" style={menuLinkStyle}>
                 Table Banking
                 </Link>
      
                <Link to="/add-contribution" style={menuLinkStyle}>
                  Add Contribution
                </Link>

                {/* NEW: ADD MEMBER LINK */}
                <Link to="/add-member" style={menuLinkStyle}>
                  Add Member
                </Link>

                <Link to="/create-chama" style={menuLinkStyle}>
                  Create Chama
                </Link>
              </div>
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="col-md-9 col-lg-10">

            {/* WELCOME SECTION */}
            <section className="mb-4">
              <h2
                className="fw-bold"
                style={{ color: '#6D214F' }}
              >
                Dashboard Overview
              </h2>

              <p style={{ color: '#79566A' }}>
                Welcome back, {username}. Here's an overview
                of your chama financial activities.
              </p>
            </section>

            {/* SUMMARY CARDS */}
            <section className="mb-4">
              <div className="row g-3">

                <div className="col-md-6 col-xl-3">
                  <div className="card shadow-sm p-3 h-100" style={cardStyle}>
                    <p className="mb-2" style={{ color: '#79566A' }}>
                      Total Savings
                    </p>

                    <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                      KSh {formatCurrency(totalContributions)}
                    </h3>

                    <small style={{ color: '#A65D83' }}>
                      Your recorded contributions
                    </small>
                  </div>
                </div>

                <div className="col-md-6 col-xl-3">
                  <div className="card shadow-sm p-3 h-100" style={cardStyle}>
                    <p className="mb-2" style={{ color: '#79566A' }}>
                      Total Contributions
                    </p>

                    <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                      {contributions.length}
                    </h3>

                    <small style={{ color: '#A65D83' }}>
                      Recorded transactions
                    </small>
                  </div>
                </div>

                <div className="col-md-6 col-xl-3">
                  <div className="card shadow-sm p-3 h-100" style={cardStyle}>
                    <p className="mb-2" style={{ color: '#79566A' }}>
                      My Chamas
                    </p>

                    <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                      {chamasLoading ? '...' : chamas.length}
                    </h3>

                    <small style={{ color: '#A65D83' }}>
                      Groups you belong to
                    </small>
                  </div>
                </div>

                <div className="col-md-6 col-xl-3">
                  <div className="card shadow-sm p-3 h-100" style={cardStyle}>
                    <p className="mb-2" style={{ color: '#79566A' }}>
                      Outstanding Loans
                    </p>

                    <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                      --
                    </h3>

                    <small style={{ color: '#A65D83' }}>
                      Loan records not connected yet
                    </small>
                  </div>
                </div>

              </div>
            </section>

            {/* MY CHAMAS */}
            <section className="mb-4">
              <div className="card shadow-sm p-4" style={cardStyle}>
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <div>
                    <h5
                      className="fw-bold mb-1"
                      style={{ color: '#6D214F' }}
                    >
                      My Chamas
                    </h5>

                    <p className="mb-0" style={{ color: '#79566A' }}>
                      Manage the savings groups you belong to.
                    </p>
                  </div>

                  <button
                    className="btn text-white"
                    style={{ backgroundColor: '#6D214F' }}
                    onClick={() => navigate('/create-chama')}
                  >
                    Create New Chama
                  </button>
                </div>

                {chamasLoading ? (
                  <p style={{ color: '#79566A' }}>
                    Loading your chamas...
                  </p>
                ) : chamasError ? (
                  <div className="alert alert-warning mb-0">
                    {chamasError}
                  </div>
                ) : chamas.length === 0 ? (
                  <div className="text-center py-4">
                    <p style={{ color: '#79566A' }}>
                      You have not created or joined any chama yet.
                    </p>

                    <button
                      className="btn text-white"
                      style={{ backgroundColor: '#6D214F' }}
                      onClick={() => navigate('/create-chama')}
                    >
                      Create Your First Chama
                    </button>
                  </div>
                ) : (
                  <div className="row g-3">
                    {chamas.map((chama) => (
                      <div className="col-md-6 col-xl-4" key={chama.id}>
                        <div
                          className="card h-100 p-3"
                          style={{
                            border: '1px solid #F8C8DC',
                            borderRadius: '12px',
                            backgroundColor: '#FFF5F8'
                          }}
                        >
                          <h5
                            className="fw-bold"
                            style={{ color: '#6D214F' }}
                          >
                            {chama.name}
                          </h5>

                          <p
                            className="mb-2"
                            style={{ color: '#79566A' }}
                          >
                            {chama.description || 'No description provided.'}
                          </p>

                          <hr />

                          <p className="mb-2">
                            <strong>Operating Model:</strong><br />
                            {formatOperatingModel(chama.operating_model)}
                          </p>

                          <p className="mb-2">
                            <strong>Contribution:</strong><br />
                            KSh {formatCurrency(chama.contribution_amount)}
                          </p>

                          <p className="mb-2">
                            <strong>Frequency:</strong><br />
                            {chama.contribution_frequency}
                          </p>

                          <p className="mb-0">
                            <strong>Status:</strong>{' '}
                            <span
                              className={
                                chama.is_active
                                  ? 'text-success'
                                  : 'text-secondary'
                              }
                            >
                              {chama.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* QUICK ACTIONS */}
            <section className="mb-4">
              <div className="card shadow-sm p-4" style={cardStyle}>
                <h5
                  className="fw-bold mb-3"
                  style={{ color: '#6D214F' }}
                >
                  Quick Actions
                </h5>

                <div className="d-flex flex-wrap gap-3">
                  <button
                    className="btn text-white px-4"
                    style={{ backgroundColor: '#6D214F' }}
                    onClick={() => navigate('/savings')}
                  >
                    View Savings
                  </button>

                  <button
                    className="btn px-4"
                    style={{
                      backgroundColor: '#F8C8DC',
                      color: '#6D214F'
                    }}
                    onClick={() => navigate('/add-contribution')}
                  >
                    Add Contribution
                  </button>

                  {/* NEW: ADD MEMBER QUICK ACTION */}
                  <button
                    className="btn px-4"
                    style={{
                      backgroundColor: '#E8A0BF',
                      color: '#6D214F'
                    }}
                    onClick={() => navigate('/add-member')}
                  >
                    Add Member
                  </button>

                  <button
                    className="btn px-4"
                    style={{
                      backgroundColor: '#E8A0BF',
                      color: '#6D214F'
                    }}
                    onClick={() => navigate('/loans')}
                  >
                    Request Loan
                  </button>

                  <button
                    className="btn btn-outline-secondary px-4"
                    onClick={() => navigate('/contribution-history')}
                  >
                    Contribution History
                  </button>
                </div>
              </div>
            </section>

            {/* RECENT CONTRIBUTIONS */}
            <section className="mb-4">
              <div className="card shadow-sm p-4" style={cardStyle}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5
                    className="fw-bold mb-0"
                    style={{ color: '#6D214F' }}
                  >
                    Recent Contributions
                  </h5>

                  <Link
                    to="/contribution-history"
                    className="text-decoration-none fw-semibold"
                    style={{ color: '#A65D83' }}
                  >
                    View All
                  </Link>
                </div>

                {contributions.length === 0 ? (
                  <p className="mb-0" style={{ color: '#79566A' }}>
                    No contributions recorded yet. Your recent
                    transactions will appear here.
                  </p>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr>
                          <th style={{ color: '#6D214F' }}>Date</th>
                          <th style={{ color: '#6D214F' }}>Description</th>
                          <th style={{ color: '#6D214F' }}>Amount</th>
                        </tr>
                      </thead>

                      <tbody>
                        {contributions.slice(-5).reverse().map((item, index) => (
                          <tr key={item.id || index}>
                            <td>{item.date || 'Not specified'}</td>
                            <td>{item.description || 'Member contribution'}</td>
                            <td className="fw-semibold">
                              KSh {formatCurrency(item.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>

            {/* FINANCIAL INFORMATION */}
            <section className="mb-4">
              <div className="row g-3">

                <div className="col-md-6">
                  <div className="card shadow-sm p-4 h-100" style={cardStyle}>
                    <h5 className="fw-bold mb-2" style={{ color: '#6D214F' }}>
                      Loans
                    </h5>

                    <p className="mb-3" style={{ color: '#79566A' }}>
                      View your loan applications, repayment
                      schedules and outstanding balances.
                    </p>

                    <Link
                      to="/loans"
                      className="text-decoration-none fw-semibold"
                      style={{ color: '#A65D83' }}
                    >
                      Manage Loans
                    </Link>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="card shadow-sm p-4 h-100" style={cardStyle}>
                    <h5 className="fw-bold mb-2" style={{ color: '#6D214F' }}>
                      Savings
                    </h5>

                    <p className="mb-3" style={{ color: '#79566A' }}>
                      Monitor your savings and review your
                      contribution history.
                    </p>

                    <Link
                      to="/savings"
                      className="text-decoration-none fw-semibold"
                      style={{ color: '#A65D83' }}
                    >
                      View My Savings
                    </Link>
                  </div>
                </div>

              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
