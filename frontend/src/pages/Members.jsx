
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function Members() {
  const token = localStorage.getItem('chamaToken')

  const [chamas, setChamas] = useState([])
  const [selectedChama, setSelectedChama] = useState('')

  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch the user's chamas
  useEffect(() => {
    const fetchChamas = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/chamas/', {
          headers: {
            Authorization: `Token ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load chamas.')
        }

        const chamaList = Array.isArray(data) ? data : data.results || []

        setChamas(chamaList)

        if (chamaList.length > 0) {
          setSelectedChama(String(chamaList[0].id))
        }
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    }

    if (token) {
      fetchChamas()
    } else {
      setError('Please log in again.')
      setLoading(false)
    }
  }, [token])

  // Fetch members when a chama is selected
  useEffect(() => {
    const fetchMembers = async () => {
      if (!selectedChama || !token) {
        setMembers([])
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/chamas/members/?chama=${selectedChama}`,
          {
            headers: {
              Authorization: `Token ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load members.')
        }

        const memberList = Array.isArray(data) ? data : data.results || []

        // Keep only members belonging to the selected chama
        const chamaMembers = memberList.filter(
          member => String(member.chama) === selectedChama
        )

        setMembers(chamaMembers)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMembers()
  }, [selectedChama, token])

  const activeMembers = members.filter(member => member.is_active)

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatRole = (role) => {
    const roles = {
      CHAIRPERSON: 'Chairperson',
      TREASURER: 'Treasurer',
      SECRETARY: 'Secretary',
      MEMBER: 'Member'
    }

    return roles[role] || role
  }

  return (
    <div style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}>

      {/* NAVBAR */}
      <nav
        className="navbar navbar-dark px-4 shadow-sm"
        style={{ backgroundColor: '#6D214F' }}
      >
        <Link
          to="/dashboard"
          className="navbar-brand fw-bold text-decoration-none"
        >
          ChamaLoop
        </Link>

        <Link to="/dashboard" className="btn btn-light">
          Back to Dashboard
        </Link>
      </nav>

      <div className="container py-5">

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h2 className="fw-bold mb-2" style={{ color: '#6D214F' }}>
              Member Management
            </h2>

            <p className="mb-0" style={{ color: '#79566A' }}>
              View and manage members of your savings groups.
            </p>
          </div>

          <Link
            to="/add-member"
            className="btn text-white"
            style={{ backgroundColor: '#6D214F' }}
          >
            Add New Member
          </Link>
        </div>

        {/* CHAMA SELECTION */}
        <div className="card border-0 shadow-sm p-4 mb-4">
          <label className="form-label fw-semibold">
            Select Chama
          </label>

          <select
            className="form-select"
            value={selectedChama}
            onChange={(e) => setSelectedChama(e.target.value)}
          >
            <option value="">Choose a chama</option>

            {chamas.map(chama => (
              <option key={chama.id} value={String(chama.id)}>
                {chama.name}
              </option>
            ))}
          </select>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {/* MEMBER SUMMARY */}
        <div className="row g-4 mb-4">

          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4">
              <p className="mb-1" style={{ color: '#79566A' }}>
                Total Members
              </p>

              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                {loading ? '...' : members.length}
              </h3>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4">
              <p className="mb-1" style={{ color: '#79566A' }}>
                Active Members
              </p>

              <h3 className="fw-bold" style={{ color: '#6D214F' }}>
                {loading ? '...' : activeMembers.length}
              </h3>
            </div>
          </div>

        </div>

        {/* MEMBERS TABLE */}
        <div className="card border-0 shadow-sm p-4">

          <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
            Registered Members
          </h4>

          {loading ? (
            <p style={{ color: '#79566A' }}>
              Loading members...
            </p>
          ) : !selectedChama ? (
            <p style={{ color: '#79566A' }}>
              Create or select a chama to view its members.
            </p>
          ) : members.length === 0 ? (
            <p style={{ color: '#79566A' }}>
              No members found in this chama yet.
            </p>
          ) : (
            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Date Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {members.map(member => (
                    <tr key={member.id}>
                      <td className="fw-semibold">
                        {member.username}
                      </td>

                      <td>
                        {member.email || 'Not provided'}
                      </td>

                      <td>
                        {formatRole(member.role)}
                      </td>

                      <td>
                        {formatDate(member.joined_at)}
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            member.is_active
                              ? 'bg-success'
                              : 'bg-secondary'
                          }`}
                        >
                          {member.is_active ? 'Active' : 'Inactive'}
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

export default Members
