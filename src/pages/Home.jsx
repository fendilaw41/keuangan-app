import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Link } from 'react-router-dom';
import { useState } from 'react';

const Home = ({ user }) => {
  const [showSaldo, setShowSaldo] = useState(false);
  const [workspace, setWorkspace] = useState('Personal');

  // Ambil data transaksi bulan ini
  const stats = useLiveQuery(async () => {
    const allTx = await db.transactions.toArray();
    const allBudgets = await db.budgets.toArray();
    
    // Create a map for budget types
    const budgetMap = {};
    allBudgets.forEach(b => {
      budgetMap[b.id] = b.name;
    });

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let totalIncome = 0;
    let totalExpense = 0;
    let totalSaving = 0;
    let monthIncome = 0;
    let monthExpense = 0;

    allTx.forEach(tx => {
      const txDate = new Date(tx.tanggal);
      const isCurrentMonth = txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
      const budgetName = budgetMap[tx.budget_id];
      const amount = Number(tx.qty) || 0; // Assuming qty is the nominal

      if (budgetName === 'Income') {
        totalIncome += amount;
        if (isCurrentMonth) monthIncome += amount;
      } else if (budgetName === 'Saving') {
        totalSaving += amount;
      } else {
        // Expense
        totalExpense += amount;
        if (isCurrentMonth) monthExpense += amount;
      }
    });

    const saldo = totalIncome - totalExpense - totalSaving;

    return {
      saldo,
      monthIncome,
      monthExpense,
      totalSaving
    };
  });

  return (
    <div className="home-wrapper pb-5">
      {/* Header Profil & Workspace */}
      <div className="d-flex justify-content-between align-items-center mb-3 mt-2 px-1">
        <div>
          <small className="text-muted d-block" style={{ fontSize: '0.8rem' }}>Selamat Datang,</small>
          <h5 className="fw-bold mb-0 text-dark">{user?.name || 'User'}</h5>
        </div>
        <div>
          <select 
            className="form-select form-select-sm border-0 bg-light shadow-sm fw-bold rounded-pill" 
            style={{ width: 'auto', paddingRight: '2rem' }}
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
          >
            <option value="Personal">Personal</option>
            <option value="Keluarga">Keluarga</option>
            <option value="Bisnis">Bisnis</option>
          </select>
        </div>
      </div>

      {/* Kartu Saldo Utama */}
      <div className="card shadow-lg border-0 mb-4 overflow-hidden position-relative" style={{ borderRadius: '24px', background: '#108ee9' }}>
        <div className="position-absolute" style={{ top: '-20px', right: '-20px', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
        <div className="card-body p-4 text-white position-relative z-1">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex align-items-center">
              <div className="bg-white bg-opacity-25 rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: '32px', height: '32px' }}>
                <i className="bi bi-wallet2 text-white" style={{ fontSize: '14px' }}></i>
              </div>
              <span className="opacity-75" style={{ fontSize: '0.9rem' }}>Total Saldo</span>
            </div>
            <i
              className={`bi ${showSaldo ? 'bi-eye-slash-fill' : 'bi-eye-fill'} opacity-75`}
              style={{ cursor: 'pointer', fontSize: '1.2rem' }}
              onClick={() => setShowSaldo(!showSaldo)}
            ></i>
          </div>
          
          <h2 className="fw-bold mb-4" style={{ letterSpacing: '1px' }}>
            {showSaldo ? `Rp ${(stats?.saldo || 0).toLocaleString('id-ID')}` : 'Rp ••••••••'}
          </h2>

          <div className="d-flex justify-content-between align-items-end mt-4">
            <div>
              <small className="opacity-50 d-block" style={{ fontSize: '0.7rem' }}>Total Tabungan</small>
              <span className="fw-bold fs-6">{showSaldo ? `Rp ${(stats?.totalSaving || 0).toLocaleString('id-ID')}` : 'Rp ••••••••'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistik Bulanan */}
      <div className="d-flex justify-content-between align-items-end mb-3 px-1">
        <h6 className="fw-bold mb-0">Bulan Ini</h6>
      </div>

      <div className="row g-3 mb-4 px-1">
        <div className="col-6">
          <div className="card border-0 shadow-sm rounded-4 h-100 position-relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #e0f2f1 0%, #e8f5e9 100%)' }}>
            <div className="position-absolute" style={{ top: '-15px', right: '-15px', width: '70px', height: '70px', background: 'radial-gradient(circle, rgba(76,175,80,0.15) 0%, rgba(76,175,80,0) 70%)', borderRadius: '50%' }}></div>
            <div className="card-body p-3 position-relative z-1">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-success bg-gradient text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0" style={{ width: '38px', height: '38px' }}>
                  <i className="bi bi-graph-up-arrow fs-5"></i>
                </div>
                <span className="text-success small fw-bold" style={{ fontSize: '0.75rem' }}>Income</span>
              </div>
              <h5 className="fw-bold text-dark mb-0 text-truncate" style={{ letterSpacing: '-0.5px', fontSize: '0.8rem' }}>{showSaldo ? `Rp ${(stats?.monthIncome || 0).toLocaleString('id-ID')}` : 'Rp ••••••'}</h5>
            </div>
          </div>
        </div>
        <div className="col-6">
          <div className="card border-0 shadow-sm rounded-4 h-100 position-relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #ffebee 0%, #fce4ec 100%)' }}>
            <div className="position-absolute" style={{ top: '-15px', right: '-15px', width: '70px', height: '70px', background: 'radial-gradient(circle, rgba(244,67,54,0.15) 0%, rgba(244,67,54,0) 70%)', borderRadius: '50%' }}></div>
            <div className="card-body p-3 position-relative z-1">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-danger bg-gradient text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0" style={{ width: '38px', height: '38px' }}>
                  <i className="bi bi-graph-down-arrow fs-5"></i>
                </div>
                <span className="text-danger small fw-bold" style={{ fontSize: '0.75rem' }}>Expense</span>
              </div>
              <h5 className="fw-bold text-dark mb-0 text-truncate" style={{ letterSpacing: '-0.5px', fontSize: '0.8rem' }}>{showSaldo ? `Rp ${(stats?.monthExpense || 0).toLocaleString('id-ID')}` : 'Rp ••••••'}</h5>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
