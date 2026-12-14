
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API_BASE_URL from '../api'

function AdminDashboard() {

  const [loans, setLoans] = useState(() => {
    const savedLoans = localStorage.getItem('chamaLoans')
    return savedLoans ? JSON.parse(savedLoans) : []
  })

  // Platform statistics
  const [users, setUsers] = useState([])
  const [chamas, setChamas] = useState([])
  const [memberships, setMemberships] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [updatingUser, setUpdatingUser] = useState(null)

  const token = localStorage.getItem('chamaToken')

  useEffect(() => {
    localStorage.setItem('chamaLoans', JSON.stringify(loans))
  }, [loans])

  // Fetch platform data from Django
  useEffect(() => {

    const fetchPlatformData = async () => {
      try {
        setLoading(true)
        setError('')

        const headers = {
          Authorization: `Token ${token}`
        }

        const [usersResponse, chamasResponse, membersResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/accounts/users/`, {
              headers
            }),
            fetch(`${API_BASE_URL}/api/chamas/`, {
              headers
            }),
            fetch(`${API_BASE_URL}/api/chamas/members/`, {
              headers
            })
          ])

        if (!usersResponse.ok || !chamasResponse.ok || !membersResponse.ok) {
          throw new Error(
            'Unable to load platform data. Please check your admin access.'
          )
        }

        const usersData = await usersResponse.json()
        const chamasData = await chamasResponse.json()
        const membersData = await membersResponse.json()

        setUsers(usersData)
        setChamas(chamasData)
        setMemberships(membersData)

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchPlatformData()
    } else {
      setError('Please log in to access the admin dashboard.')
      setLoading(false)
    }

  }, [token])

  const pendingLoans = loans.filter(
    loan => loan.status === 'Pending'
  )

  const approvedLoans = loans.filter(
    loan => loan.status === 'Approved'
  )

  const totalApproved = approvedLoans.reduce(
    (total, loan) => total + loan.amount, 0
  )

  const updateLoanStatus = (id, status) => {
    setLoans(previousLoans =>
      previousLoans.map(loan =>
        loan.id === id ? { ...loan, status } : loan
      )
    )
  }

  // Activate or deactivate a registered user
  const updateUserStatus = async (userId, isActive) => {

    const action = isActive ? 'activate' : 'deactivate'

    if (!window.confirm(`Are you sure you want to ${action} this account?`)) {
      return
    }

    try {
      setUpdatingUser(userId)
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API_BASE_URL}/api/accounts/users/${userId}/status/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`
          },
          body: JSON.stringify({
            is_active: isActive
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to update account status.'
        )
      }

      setUsers(previousUsers =>
        previousUsers.map(user =>
          user.id === userId
            ? { ...user, is_active: data.is_active }
            : user
        )
      )

      setSuccess(data.message)

    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingUser(null)
    }
  }

  // Deactivate a chama
  const deleteChama = async (chamaId, chamaName) => {

    if (!window.confirm(
      `Are you sure you want to delete ${chamaName}? Its financial records will be preserved.`
    )) {
      return
    }

    try {
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API_BASE_URL}/api/chamas/${chamaId}/delete/`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Token ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to delete chama.')
      }

      setChamas(previousChamas =>
        previousChamas.filter(chama => chama.id !== chamaId)
      )

      setSuccess(data.message)

    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}>

      {/* NAVBAR */}
      <nav
        className="navbar navbar-dark px-4 shadow-sm"
        style={{ backgroundColor: '#6D214F' }}
      >
        <span className="navbar-brand fw-bold">
          ChamaLoop Admin
        </span>

        <Link to="/dashboard" className="btn btn-light">
          Member Dashboard
        </Link>
      </nav>

      <div className="container py-5">

        <h2 className="fw-bold mb-2" style={{ color: '#6D214F' }}>
          Admin Dashboard
        </h2>

        <p className="text-muted mb-4">
          Manage your chama activities and monitor performance.
        </p>

        {/* ADMIN NAVIGATION */}
        <div className="row g-3 mb-5">

          <div className="col-12 col-sm-6 col-lg">
            <Link to="/members" className="text-decoration-none">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h5 style={{ color: '#6D214F' }}>Members</h5>
                <p className="text-muted mb-0">Manage chama members</p>
              </div>
            </Link>
          </div>

          <div className="col-12 col-sm-6 col-lg">
            <Link to="/loans" className="text-decoration-none">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h5 style={{ color: '#6D214F' }}>Loans</h5>
                <p className="text-muted mb-0">View loan applications</p>
              </div>
            </Link>
          </div>

          <div className="col-12 col-sm-6 col-lg">
            <Link to="/mary-go-round" className="text-decoration-none">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h5 style={{ color: '#6D214F' }}>Mary Go Round</h5>
                <p className="text-muted mb-0">Manage payout rotations</p>
              </div>
            </Link>
          </div>

          <div className="col-12 col-sm-6 col-lg">
            <Link to="/table-banking" className="text-decoration-none">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h5 style={{ color: '#6D214F' }}>Table Banking</h5>
                <p className="text-muted mb-0">Manage group funds</p>
              </div>
            </Link>
          </div>

          <div className="col-12 col-sm-6 col-lg">
            <Link to="/reports" className="text-decoration-none">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h5 style={{ color: '#6D214F' }}>Reports</h5>
                <p className="text-muted mb-0">
                  View financial and activity reports
                </p>
              </div>
            </Link>
          </div>

        </div>

        {/* PLATFORM STATISTICS */}
        <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
          Platform Overview
        </h4>

        {loading && (
          <p className="text-muted">Loading platform information...</p>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        <div className="row g-4 mb-5">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-1">Registered Users</p>
              <h3 style={{ color: '#6D214F' }}>
                {users.length}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-1">Total Chamas</p>
              <h3 style={{ color: '#6D214F' }}>
                {chamas.length}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-1">Total Memberships</p>
              <h3 style={{ color: '#6D214F' }}>
                {memberships.length}
              </h3>
            </div>
          </div>

        </div>

        {/* CHAMA MANAGEMENT */}
        <div className="card border-0 shadow-sm p-4 mb-5">

          <h4 className="fw-bold mb-4" style={{ color: '#6D214F' }}>
            Chama Management
          </h4>

          {chamas.length === 0 ? (
            <p className="text-muted text-center py-4">
              {loading ? 'Loading chamas...' : 'No registered chamas found.'}
            </p>
          ) : (

            <div className="table-responsive">
              <table className="table table-hover align-middle">

                <thead>
                  <tr>
                    <th>#</th>
                    <th>Chama Name</th>
                    <th>Operating Model</th>
                    <th>Contribution</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {chamas.map((chama, index) => (

                    <tr key={chama.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{chama.name}</td>
                      <td>{chama.operating_model}</td>
                      <td>
                        KES {Number(chama.contribution_amount).toLocaleString()}
                      </td>
                      <td>
                        <span className={`badge ${
                          chama.is_active ? 'bg-success' : 'bg-secondary'
                        }`}>
                          {chama.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        {chama.is_active ? (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteChama(chama.id, chama.name)}
                          >
                            Delete
                          </button>
                        ) : (
                          <span className="text-muted">Deactivated</span>
                        )}
                      </td>
                    </tr>

                  ))}
                </tbody>

              </table>
            </div>

          )}

        </div>

        {/* REGISTERED USERS */}
        <div className="card border-0 shadow-sm p-4 mb-5">

          <h4 className="fw-bold mb-4" style={{ color: '#6D214F' }}>
            Registered ChamaLoop Users
          </h4>

          <div className="table-responsive">

            <table className="table table-hover align-middle">

              <thead>
                <tr>
                  <th>#</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>First Name</th>
                  <th>Last Name</th>
                  <th>Date Registered</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {users.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">
                      {loading
                        ? 'Loading users...'
                        : 'No registered users found.'}
                    </td>
                  </tr>
                ) : (

                  users.map((user, index) => (

                    <tr key={user.id}>
                      <td>{index + 1}</td>
                      <td>{user.username}</td>
                      <td>{user.email || 'Not provided'}</td>
                      <td>{user.first_name || '-'}</td>
                      <td>{user.last_name || '-'}</td>
                      <td>
                        {new Date(user.date_joined).toLocaleDateString('en-KE')}
                      </td>

                      <td>
                        <span className={`badge ${
                          user.is_active ? 'bg-success' : 'bg-danger'
                        }`}>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td>
                        {user.is_superuser ? (
                          <span className="text-muted">Protected</span>
                        ) : (
                          <button
                            className={`btn btn-sm ${
                              user.is_active ? 'btn-danger' : 'btn-success'
                            }`}
                            disabled={updatingUser === user.id}
                            onClick={() =>
                              updateUserStatus(user.id, !user.is_active)
                            }
                          >
                            {updatingUser === user.id
                              ? 'Updating...'
                              : user.is_active
                              ? 'Deactivate'
                              : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* LOAN SUMMARY */}
        <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
          Loan Overview
        </h4>

        <div className="row g-4 mb-5">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Pending Loan Requests</p>
              <h3 style={{ color: '#6D214F' }}>
                {pendingLoans.length}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Approved Loans</p>
              <h3 style={{ color: '#6D214F' }}>
                {approvedLoans.length}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Total Approved Loans</p>
              <h3 style={{ color: '#6D214F' }}>
                KES {totalApproved.toLocaleString()}
              </h3>
            </div>
          </div>

        </div>

        {/* LOAN MANAGEMENT */}
        <div className="card border-0 shadow-sm p-4">

          <h4 className="fw-bold mb-4" style={{ color: '#6D214F' }}>
            Loan Management
          </h4>

          <div className="table-responsive">

            <table className="table table-hover align-middle">

              <thead>
                <tr>
                  <th>Amount</th>
                  <th>Reason</th>
                  <th>Repayment Period</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {loans.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No loan applications available.
                    </td>
                  </tr>
                ) : (

                  loans.map(loan => (

                    <tr key={loan.id}>

                      <td>KES {loan.amount.toLocaleString()}</td>
                      <td>{loan.reason}</td>
                      <td>{loan.period}</td>

                      <td>
                        <span className={`badge ${
                          loan.status === 'Approved'
                            ? 'bg-success'
                            : loan.status === 'Rejected'
                            ? 'bg-danger'
                            : 'bg-warning text-dark'
                        }`}>
                          {loan.status}
                        </span>
                      </td>

                      <td>
                        {loan.status === 'Pending' ? (
                          <div className="d-flex gap-2">

                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => updateLoanStatus(loan.id, 'Approved')}
                            >
                              Approve
                            </button>

                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => updateLoanStatus(loan.id, 'Rejected')}
                            >
                              Reject
                            </button>

                          </div>
                        ) : (
                          <span className="text-muted">Reviewed</span>
                        )}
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

export default AdminDashboard
