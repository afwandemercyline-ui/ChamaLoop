
import { Link } from 'react-router-dom'
import backgroundImage from '../assets/istockphoto-2295046592-1024x1024.jpg'

function Home() {
  const features = [
    {
      number: '01',
      title: 'Savings & Contributions',
      description: 'Record member contributions and monitor group savings.'
    },
    {
      number: '02',
      title: 'Members & Loans',
      description: 'Organize members, manage loans and track repayments.'
    },
    {
      number: '03',
      title: 'Group Activities & Reports',
      description: 'Manage Mary Go Round, table banking and financial reports.'
    }
  ]

  return (
    <div style={{ backgroundColor: '#FFF5FF', minHeight: '100vh' }}>

      {/* NAVBAR */}
      <nav
        className="navbar navbar-expand-lg navbar-dark py-3"
        style={{ backgroundColor: '#6D214F' }}
      >
        <div className="container">
          <Link className="navbar-brand fw-bold fs-3" to="/">
            ChamaLoop<span style={{ color: '#F8C8DC' }}>.</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarContent"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarContent">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
              <li className="nav-item">
                <a className="nav-link" href="#home">Home</a>
              </li>

              <li className="nav-item">
                <a className="nav-link" href="#about">About Us</a>
              </li>

              <li className="nav-item">
                <a className="nav-link" href="#features">Features</a>
              </li>

              <li className="nav-item">
                <Link className="nav-link" to="/login">Login</Link>
              </li>

              <li className="nav-item">
                <Link
                  className="btn fw-semibold px-4"
                  to="/register"
                  style={{
                    backgroundColor: '#F8C8DC',
                    color: '#6D214F',
                    borderRadius: '25px'
                  }}
                >
                  Get Started
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section
        id="home"
        className="py-5"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.65), rgba(255,255,255,0.65)), url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="container py-lg-5">
          <div className="row align-items-center g-5">

            <div className="col-lg-6">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{
                  backgroundColor: '#f8c8dc',
                  color: '#6D214F'
                }}
              >
                Pamoja Tunaweza
              </span>

              <h1
                className="display-4 fw-bold mb-4"
                style={{ color: '#FF00FF' }}
              >
                Save Smart.
                <br />
                Grow Pamoja.
              </h1>

              <p
                className="fs-5 mb-3"
                style={{
                  color: '#090a70',
                  lineHeight: '1.8',
                  fontFamily: 'cursive'
                }}
              >
                ChamaLoop makes managing your chama simple.
                Bring savings, contributions and loans together
                in one place and grow towards shared financial goals.
              </p>

              <p
                className="mb-4 fw-semibold"
                style={{ color: '#FF1493' }}
              >
                Building stronger communities, pamoja.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ABOUT AND FEATURES SECTION */}
      <section id="about" className="py-4 bg-white">
        <div className="container py-4">

          <div className="text-center mb-4">
            <p
              className="fw-semibold mb-2"
              style={{ color: '#A65D83' }}
            >
              ABOUT CHAMALOOP
            </p>

            <h2
              className="fw-bold mb-3"
              style={{ color: '#6D214F' }}
            >
              Everything Your Chama Needs
            </h2>

            <p
              className="mx-auto mb-0"
              style={{
                maxWidth: '750px',
                color: '#79566A',
                lineHeight: '1.8'
              }}
            >
              ChamaLoop brings essential chama activities together
              in one convenient platform, making group financial
              management simpler, more transparent and efficient.
            </p>
          </div>

          {/* FEATURES */}
          <div id="features" className="row g-3 mt-3">

            {features.map((feature) => (
              <div className="col-md-4" key={feature.number}>
                <div
                  className="card border-0 shadow-sm p-4 h-100"
                  style={{ borderRadius: '18px' }}
                >
                  <span
                    className="fw-bold mb-2"
                    style={{
                      color: '#D47FA5',
                      letterSpacing: '2px'
                    }}
                  >
                    {feature.number}
                  </span>

                  <h5
                    className="fw-bold"
                    style={{ color: '#6D214F' }}
                  >
                    {feature.title}
                  </h5>

                  <p
                    className="mb-0"
                    style={{ color: '#79566A' }}
                  >
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}

          </div>

          <h5
            className="fw-bold text-center mt-4 mb-0"
            style={{ color: '#A65D83' }}
          >
            Akiba ni maendeleo.
          </h5>

        </div>
      </section>

      {/* CALL TO ACTION */}
      <section
        className="py-4"
        style={{ backgroundColor: '#6D214F' }}
      >
        <div className="container text-center py-3">

          <p
            className="fw-semibold mb-2"
            style={{ color: '#F8C8DC' }}
          >
            GROW TOGETHER
          </p>

          <h2 className="fw-bold text-white mb-2">
            Ready to Grow Together?
          </h2>

          <p className="text-white mb-3">
            Start managing your chama with ChamaLoop today.
          </p>

          <Link
            to="/register"
            className="btn px-5 fw-bold"
            style={{
              backgroundColor: '#F8C8DC',
              color: '#6D214F',
              borderRadius: '10px'
            }}
          >
            Get Started Today
          </Link>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-3" style={{ backgroundColor: '#FFFFFF' }}>
        <div className="container text-center">

          <h4 className="fw-bold" style={{ color: '#6D214F' }}>
            ChamaLoop.
          </h4>

          <p className="small mb-1" style={{ color: '#79566A' }}>
            Together, we grow.
          </p>

          <p className="small mb-0" style={{ color: '#79566A' }}>
            © {new Date().getFullYear()} ChamaLoop. All rights reserved.
          </p>

        </div>
      </footer>

    </div>
  )
}

export default Home
