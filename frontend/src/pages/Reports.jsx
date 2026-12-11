
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function Reports() {
  const [contributions, setContributions] = useState([])
  const [members, setMembers] = useState([])
  const [loans, setLoans] = useState([])
  const [transactions, setTransactions] = useState([])
  const [rotations, setRotations] = useState([])

  // Safely read saved data from localStorage
  useEffect(() => {
    const readData = (key) => {
      try {
        const savedData = JSON.parse(
          localStorage.getItem(key) || '[]'
        )

        return Array.isArray(savedData) ? savedData : []
      } catch {
        return []
      }
    }

    setContributions(readData('chamaContributions'))
    setMembers(readData('chamaMembers'))
    setLoans(readData('chamaLoans'))
    setTransactions(readData('tableBankingTransactions'))
    setRotations(readData('maryGoRound'))
  }, [])

  // CONTRIBUTION REPORTS
  const totalContributions = contributions.reduce(
    (total, item) => total + Number(item.amount || 0), 0
  )

  const maryGoRoundContributions = contributions
    .filter(item => item.contributionType === 'Mary Go Round')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const tableBankingContributions = contributions
    .filter(item => item.contributionType === 'Table Banking')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  // MEMBER REPORT
  const totalMembers = members.length

  // LOAN REPORT
  const pendingLoans = loans.filter(
    loan => loan.status === 'Pending'
  ).length

  const approvedLoans = loans.filter(
    loan => loan.status === 'Approved'
  ).length

  const rejectedLoans = loans.filter(
    loan => loan.status === 'Rejected'
  ).length

  // TABLE BANKING REPORT
  const deposits = transactions
    .filter(item => item.type === 'Deposit' || item.type === 'Repayment')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const withdrawals = transactions
    .filter(item => item.type === 'Withdrawal' || item.type === 'Loan Issued')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const tableBalance = deposits - withdrawals

  // MARY GO ROUND REPORT
  const completedRotations = rotations.filter(
    item => item.status === 'Completed'
  ).length

  const upcomingRotations = rotations.filter(
    item => item.status === 'Upcoming'
  ).length

  // Currency formatting
  const formatMoney = (amount) =>
    Number(amount).toLocaleString('en-KE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })

  return (
    <div style={{ backgroundColor: '#FFF5F8', minHeight: '100vh' }}>

      {/* NAVBAR */}
      <nav
        className="navbar navbar-dark px-4 shadow-sm"
        style={{ backgroundColor: '#6D214F' }}
      >
        <span className="navbar-brand fw-bold">
          ChamaLoop Reports
        </span>

        <Link to="/admin" className="btn btn-light">
          Back to Admin
        </Link>
      </nav>

      <div className="container py-5">

        <h2 className="fw-bold mb-2" style={{ color: '#6D214F' }}>
          Financial & Activity Reports
        </h2>

        <p className="text-muted mb-4">
          Overview of your chama's financial activities and operations.
        </p>

        {/* FINANCIAL SUMMARY */}
        <h5 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
          Financial Summary
        </h5>

        <div className="row g-4 mb-5">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted">Total Contributions</p>
              <h3 style={{ color: '#6D214F' }}>
                KSh {formatMoney(totalContributions)}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted">Table Banking Balance</p>
              <h3 style={{ color: '#6D214F' }}>
                KSh {formatMoney(tableBalance)}
              </h3>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted">Total Members</p>
              <h3 style={{ color: '#6D214F' }}>
                {totalMembers}
              </h3>
            </div>
          </div>

        </div>

        {/* CONTRIBUTION BREAKDOWN */}
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h5 className="fw-bold mb-4" style={{ color: '#6D214F' }}>
            Contribution Breakdown
          </h5>

          <div className="row text-center">

            <div className="col-md-4 mb-3">
              <h3 style={{ color: '#6D214F' }}>
                KSh {formatMoney(maryGoRoundContributions)}
              </h3>
              <p className="text-muted">Mary Go Round</p>
            </div>

            <div className="col-md-4 mb-3">
              <h3 style={{ color: '#6D214F' }}>
                KSh {formatMoney(tableBankingContributions)}
              </h3>
              <p className="text-muted">Table Banking</p>
            </div>

            <div className="col-md-4 mb-3">
              <h3 style={{ color: '#6D214F' }}>
                {contributions.length}
              </h3>
              <p className="text-muted">Total Transactions</p>
            </div>

          </div>
        </div>

        {/* LOAN REPORT */}
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h5 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
            Loan Report
          </h5>

          <div className="row text-center">

            <div className="col-md-4">
              <h3>{pendingLoans}</h3>
              <p className="text-warning">Pending Loans</p>
            </div>

            <div className="col-md-4">
              <h3>{approvedLoans}</h3>
              <p className="text-success">Approved Loans</p>
            </div>

            <div className="col-md-4">
              <h3>{rejectedLoans}</h3>
              <p className="text-danger">Rejected Loans</p>
            </div>

          </div>
        </div>

        {/* TABLE BANKING REPORT */}
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h5 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
            Table Banking Report
          </h5>

          <div className="row text-center">

            <div className="col-md-6">
              <h3 className="text-success">
                KSh {formatMoney(deposits)}
              </h3>
              <p className="text-muted">Deposits & Repayments</p>
            </div>

            <div className="col-md-6">
              <h3 className="text-danger">
                KSh {formatMoney(withdrawals)}
              </h3>
              <p className="text-muted">Withdrawals & Loans Issued</p>
            </div>

          </div>
        </div>

        {/* MARY GO ROUND REPORT */}
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h5 className="fw-bold mb-3" style={{ color: '#6D214F' }}>
            Mary Go Round Report
          </h5>

          <div className="row text-center">

            <div className="col-md-6">
              <h3 className="text-success">{completedRotations}</h3>
              <p className="text-muted">Completed Payouts</p>
            </div>

            <div className="col-md-6">
              <h3 className="text-warning">{upcomingRotations}</h3>
              <p className="text-muted">Upcoming Payouts</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default Reports
