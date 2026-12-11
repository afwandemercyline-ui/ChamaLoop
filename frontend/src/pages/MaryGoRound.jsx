
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function MaryGoRound() {

  const [members, setMembers] = useState(() => {
    const savedMembers = localStorage.getItem('chamaMembers')
    return savedMembers ? JSON.parse(savedMembers) : []
  })

  const [contribution, setContribution] = useState('1000')

  const [selectedMemberIds, setSelectedMemberIds] = useState([])

  const [rotation, setRotation] = useState(() => {
    const savedRotation = localStorage.getItem('maryGoRound')
    return savedRotation ? JSON.parse(savedRotation) : []
  })

  // Check whether the logged-in user is an administrator
  const isAdmin =
    localStorage.getItem('chamaIsStaff') === 'true' ||
    localStorage.getItem('chamaIsSuperuser') === 'true'

  useEffect(() => {
    localStorage.setItem('maryGoRound', JSON.stringify(rotation))
  }, [rotation])

  const handleMemberSelection = (e) => {
    const selected = Array.from(
      e.target.selectedOptions,
      option => Number(option.value)
    )

    setSelectedMemberIds(selected)
  }

  const addToRotation = () => {

    if (!isAdmin) return

    const amount = Number(contribution)

    if (!amount || amount <= 0) {
      alert('Please enter a valid contribution amount.')
      return
    }

    if (selectedMemberIds.length === 0) {
      alert('Please select at least one member.')
      return
    }

    const newMembers = members.filter(member =>
      selectedMemberIds.includes(Number(member.id)) &&
      member.status === 'Active' &&
      !rotation.some(item => Number(item.memberId) === Number(member.id))
    )

    if (newMembers.length === 0) {
      alert('The selected members are already in the rotation or are inactive.')
      return
    }

    const newEntries = newMembers.map(member => ({
      id: Date.now() + Number(member.id),
      memberId: member.id,
      name: member.name,
      amount: amount,
      status: 'Upcoming'
    }))

    setRotation([...rotation, ...newEntries])
    setSelectedMemberIds([])
  }

  const updateStatus = (id, status) => {

    if (!isAdmin) return

    setRotation(rotation.map(item =>
      item.id === id ? { ...item, status } : item
    ))
  }

  const completed = rotation.filter(
    item => item.status === 'Completed'
  ).length

  const currentTurn = rotation.find(
    item => item.status === 'Upcoming'
  )

  const totalPayout = rotation.reduce(
    (total, item) => total + Number(item.amount),
    0
  )

  const availableMembers = members.filter(member =>
    member.status === 'Active' &&
    !rotation.some(item => Number(item.memberId) === Number(member.id))
  )

  return (
    <div style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}>

      {/* NAVBAR */}
      <nav
        className="navbar navbar-dark px-4 shadow-sm"
        style={{ backgroundColor: '#6D214F' }}
      >
        <span className="navbar-brand fw-bold">
          ChamaLoop
        </span>

        {isAdmin ? (
          <Link to="/admin" className="btn btn-light">
            Admin Dashboard
          </Link>
        ) : (
          <Link to="/dashboard" className="btn btn-light">
            Member Dashboard
          </Link>
        )}
      </nav>

      <div className="container py-5">

        <h2 className="fw-bold mb-2" style={{ color: '#6D214F' }}>
          Mary Go Round
        </h2>

        <p className="text-muted mb-4">
          Manage contributions and member payout rotations.
        </p>

        {/* SUMMARY */}
        <div className="row g-4 mb-4">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Total Participants</p>
              <h3 style={{ color: '#6D214F' }}>{rotation.length}</h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Completed Payouts</p>
              <h3 style={{ color: '#6D214F' }}>{completed}</h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Next Recipient</p>
              <h5 style={{ color: '#6D214F' }}>
                {currentTurn ? currentTurn.name : 'Not assigned'}
              </h5>
            </div>
          </div>

        </div>

        {/* SET UP ROTATION - ADMIN ONLY */}
        {isAdmin && (
          <div className="card border-0 shadow-sm p-4 mb-4">

            <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
              Set Up Rotation
            </h4>

            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">
                  Contribution Per Member (KES)
                </label>

                <input
                  type="number"
                  className="form-control"
                  min="1"
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Select Members
                </label>

                <select
                  className="form-select"
                  multiple
                  size="5"
                  value={selectedMemberIds.map(String)}
                  onChange={handleMemberSelection}
                >
                  {availableMembers.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            <button
              className="btn text-white mt-3"
              style={{ backgroundColor: '#6D214F' }}
              onClick={addToRotation}
            >
              Add Selected Members
            </button>

            {members.length === 0 && (
              <p className="text-danger mt-3 mb-0">
                Add members in Member Management before setting up a rotation.
              </p>
            )}

            {members.length > 0 && availableMembers.length === 0 && (
              <p className="text-muted mt-3 mb-0">
                All active members have already been added to the rotation.
              </p>
            )}

          </div>
        )}

        {/* ROTATION TABLE */}
        <div className="card border-0 shadow-sm p-4">

          <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
            Payout Rotation Schedule
          </h4>

          <div className="table-responsive">

            <table className="table table-hover align-middle">

              <thead>
                <tr>
                  <th>Turn</th>
                  <th>Member</th>
                  <th>Contribution (KES)</th>
                  <th>Payout Amount (KES)</th>
                  <th>Status</th>
                  {isAdmin && <th>Action</th>}
                </tr>
              </thead>

              <tbody>

                {rotation.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 6 : 5}
                      className="text-center text-muted py-4"
                    >
                      No rotation schedule created yet.
                    </td>
                  </tr>
                ) : (

                  rotation.map((item, index) => (

                    <tr key={item.id}>
                      <td>{index + 1}</td>

                      <td>{item.name}</td>

                      <td>
                        KES {Number(item.amount).toLocaleString()}
                      </td>

                      <td>
                        KES {totalPayout.toLocaleString()}
                      </td>

                      <td>
                        <span className={`badge ${
                          item.status === 'Completed'
                            ? 'bg-success'
                            : 'bg-warning text-dark'
                        }`}>
                          {item.status}
                        </span>
                      </td>

                      {isAdmin && (
                        <td>
                          {item.status === 'Upcoming' && (
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => updateStatus(item.id, 'Completed')}
                            >
                              Mark Completed
                            </button>
                          )}
                        </td>
                      )}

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

export default MaryGoRound
