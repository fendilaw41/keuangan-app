import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

const Layout = ({ onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Daftar menu utama (yang ada di footer)
  const mainMenus = ['/', '/transaksi', '/riwayat'];
  const isMainMenu = mainMenus.includes(location.pathname);

  // Mapping Judul Halaman untuk Sub-menu
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/transaksi') return 'Transaksi Baru';
    if (path === '/riwayat') return 'Riwayat Transaksi';
    return 'Keuangan App';
  };

  return (
    <>
      {/* Header Area */}
      <div className="header-area" id="headerArea">
        <div className="container-fluid h-100 d-flex align-items-center justify-content-between px-3">
          {isMainMenu ? (
            <>
              {/* Tampilan Menu Utama (Logo & Toggler) */}
              <div className="logo-wrapper">
                <Link to="/">
                  <h5 className="mb-0 fw-bold text-primary">Keuangan App</h5>
                </Link>
              </div>
              <div className="navbar--toggler" id="affanNavbarToggler" onClick={onLogout} style={{ cursor: 'pointer' }}>
                <i className="bi bi-box-arrow-right fs-4"></i>
              </div>
            </>
          ) : (
            <>
              {/* Tampilan Sub-Menu (Back Button & Title) */}
              <div className="back-button">
                <button className="btn btn-sm p-0 text-primary" onClick={() => navigate(-1)}>
                  <i className="bi bi-arrow-left fs-4"></i>
                </button>
              </div>
              <div className="page-heading">
                <h6 className="mb-0 fw-bold">{getPageTitle()}</h6>
              </div>
              <div className="setting-wrapper">
              </div>
            </>
          )}
        </div>
      </div>

      <div className="page-content-wrapper pb-3">
        <div className="container-fluid px-3">
          <Outlet />
        </div>
      </div>

      {/* Footer Nav */}
      <div className="footer-nav-area" id="footerNav">
        <div className="container px-0">
          <div className="footer-nav position-relative shadow-sm" style={{ borderTop: '1px solid #ebebeb' }}>
            <ul className="h-100 d-flex align-items-center justify-content-between ps-0 mb-0">
              <li className={location.pathname === '/' ? 'active' : ''}>
                <Link to="/">
                  <i className={`bi ${location.pathname === '/' ? 'bi-house-fill' : 'bi-house'}`} style={{ fontSize: '20px' }}></i>
                  <span>Home</span>
                </Link>
              </li>
              <li className={location.pathname === '/transaksi' ? 'active' : ''}>
                <Link to="/transaksi">
                  <i className={`bi ${location.pathname === '/transaksi' ? 'bi-cart-plus-fill' : 'bi-cart-plus'}`} style={{ fontSize: '20px' }}></i>
                  <span>Transaksi</span>
                </Link>
              </li>
              <li className={location.pathname === '/riwayat' ? 'active' : ''}>
                <Link to="/riwayat">
                  <i className={`bi ${location.pathname === '/riwayat' ? 'bi-clock-fill' : 'bi-clock'}`} style={{ fontSize: '20px' }}></i>
                  <span>Riwayat</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default Layout;
