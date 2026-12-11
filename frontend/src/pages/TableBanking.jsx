
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function TableBanking() {

  const [members, setMembers] = useState(() => {
    const savedMembers = localStorage.getItem('chamaMembers')
    return savedMembers ? JSON.parse(savedMembers) : []
  })

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('tableBankingTransactions')
    return saved ? JSON.parse(saved) : []
  })

  const [type, setType] = useState('Deposit')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [selectedMemberId, setSelectedMemberId] = useState('')

  const isAdmin =
    localStorage.getItem('chamaIsStaff') === 'true' ||
    localStorage.getItem('chamaIsSuperuser') === 'true'

  useEffect(() => {
    localStorage.setItem(
      'tableBankingTransactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  const totalDeposits = transactions
    .filter(item => item.type === 'Deposit' || item.type === 'Repayment')
    .reduce((total, item) => total + Number(item.amount), 0)

  const totalWithdrawals = transactions
    .filter(item => item.type === 'Withdrawal' || item.type === 'Loan Issued')
    .reduce((total, item) => total + Number(item.amount), 0)

  const balance = totalDeposits - totalWithdrawals

  const addTransaction = (e) => {
    e.preventDefault()

    const value = Number(amount)

    if (!value || value <= 0 || !description.trim()) {
      alert('Please enter a valid amount and description.')
      return
    }

    if (!selectedMemberId) {
      alert('Please select a member.')
      return
    }

    const member = members.find(
      m => Number(m.id) === Number(selectedMemberId)
    )

    if (!member) {
      alert('Selected member could not be found.')
      return
    }

    if (
      (type === 'Withdrawal' || type === 'Loan Issued') &&
      value > balance
    ) {
      alert('Insufficient funds in the table banking pool.')
      return
    }

    const newTransaction = {
      id: Date.now(),
      memberId: member.id,
      memberName: member.name,
      type,
      amount: value,
      description: description.trim(),
      date: new Date().toLocaleDateString()
    }

    setTransactions([...transactions, newTransaction])

    setAmount('')
    setDescription('')
    setSelectedMemberId('')
    setType('Deposit')
  }

  const activeMembers = members.filter(
    member => member.status === 'Active'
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
          Table Banking
        </h2>

        <p className="text-muted mb-4">
          Manage chama deposits, withdrawals, loans and repayments.
        </p>

        {/* SUMMARY CARDS */}
        <div className="row g-4 mb-4">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Available Pool Balance</p>
              <h3 style={{ color: '#6D214F' }}>
                KES {balance.toLocaleString()}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Total Deposits & Repayments</p>
              <h3 style={{ color: '#6D214F' }}>
                KES {totalDeposits.toLocaleString()}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <p className="text-muted mb-1">Total Withdrawals & Loans</p>
              <h3 style={{ color: '#6D214F' }}>
                KES {totalWithdrawals.toLocaleString()}
              </h3>
            </div>
          </div>

        </div>

        {/* RECORD TRANSACTION - ADMIN ONLY */}
        {isAdmin && (
          <div className="card border-0 shadow-sm p-4 mb-4">

            <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
              Record Transaction
            </h4>

            <form onSubmit={addTransaction}>

              <div className="row g-3">

                <div className="col-md-4">
                  <label className="form-label">Transaction Type</label>

                  <select
                    className="form-select"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="Deposit">Deposit</option>
                    <option value="Withdrawal">Withdrawal</option>
                    <option value="Loan Issued">Loan Issued</option>
                    <option value="Repayment">Loan Repayment</option>
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label">Select Member</label>

                  <select
                    className="form-select"
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    required
                  >
                    <option value="">Choose a member</option>

                    {activeMembers.map(member => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label">Amount (KES)</label>

                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-12">
                  <label className="form-label">Description</label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Transaction details"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

              </div>

              <button
                type="submit"
                className="btn text-white mt-3"
                style={{ backgroundColor: '#6D214F' }}
              >
                Save Transaction
              </button>

              {activeMembers.length === 0 && (
                <p className="text-danger mt-3 mb-0">
                  No active members found. Add active members in Member Management first.
                </p>
              )}

            </form>

          </div>
        )}

        {/* TRANSACTION HISTORY */}
        <div className="card border-0 shadow-sm p-4">

          <h4 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
            Transaction History
          </h4>

          <div className="table-responsive">

            <table className="table table-hover align-middle">

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Member</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Amount (KES)</th>
                </tr>
              </thead>

              <tbody>

                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No transactions recorded yet.
                    </td>
                  </tr>
                ) : (

                  transactions.map(item => (

                    <tr key={item.id}>
                      <td>{item.date}</td>
                      <td>{item.memberName || 'Not recorded'}</td>
                      <td>{item.type}</td>
                      <td>{item.description}</td>
                      <td>{Number(item.amount).toLocaleString()}</td>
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

export default TableBanking
