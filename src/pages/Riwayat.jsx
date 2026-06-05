import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { useState } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import toast from 'react-hot-toast';

const Riwayat = () => {
  const date = new Date();
  const toYMD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  
  const firstDay = toYMD(new Date(date.getFullYear(), date.getMonth(), 1));
  const lastDay = toYMD(new Date(date.getFullYear(), date.getMonth() + 1, 0));

  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(lastDay);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedTx, setSelectedTx] = useState(null);
  const [typeFilter, setTypeFilter] = useState('All');
  const [showSaldo, setShowSaldo] = useState(false);
  const [swipeState, setSwipeState] = useState({ id: null, startX: 0, currentX: 0 });

  const handleTouchStart = (e, id) => {
    setSwipeState({ id, startX: e.touches[0].clientX, currentX: e.touches[0].clientX });
  };

  const handleTouchMove = (e, id) => {
    if (swipeState.id !== id) return;
    const currentX = e.touches[0].clientX;
    if (currentX > swipeState.startX) {
      setSwipeState(prev => ({ ...prev, currentX }));
    }
  };

  const handleTouchEnd = (id, tx) => {
    if (swipeState.id !== id) return;
    const diffX = swipeState.currentX - swipeState.startX;
    setSwipeState({ id: null, startX: 0, currentX: 0 });

    if (diffX > 100) {
      const txDate = new Date(tx.tanggal);
      const now = new Date();
      // Calculate diff in ms
      const diffTime = Math.abs(now.getTime() - txDate.getTime());
      if (diffTime > 24 * 60 * 60 * 1000) {
        toast.error('Data transaksi lebih dari 24 jam tidak dapat dihapus!');
        return;
      }
      
      if (window.confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
        db.transactions.delete(id).then(() => {
          toast.success('Transaksi berhasil dihapus');
        }).catch(() => {
          toast.error('Gagal menghapus transaksi');
        });
      }
    }
  };

  const transactions = useLiveQuery(() => 
    db.transactions.where('tanggal').between(startDate, endDate, true, true).reverse().toArray()
  , [startDate, endDate]);

  const budgets = useLiveQuery(() => db.budgets.toArray());
  const items = useLiveQuery(() => db.items.toArray());
  const payments = useLiveQuery(() => db.payments.toArray());

  if (!transactions || !budgets || !items || !payments) return <div className="text-center p-5"><div className="spinner-border text-primary" role="status"></div></div>;

  const budgetMap = {};
  budgets.forEach(b => budgetMap[b.id] = b);
  
  const itemMap = {};
  items.forEach(i => itemMap[i.id] = i.nama_item);

  const paymentMap = {};
  payments.forEach(p => paymentMap[p.id] = p);


  const filteredTxs = !transactions ? [] : transactions.filter(tx => {
    if (typeFilter === 'All') return true;
    const name = budgetMap[tx.budget_id]?.name;
    if (typeFilter === 'Income') return name === 'Income';
    if (typeFilter === 'Saving') return name === 'Saving';
    if (typeFilter === 'Expense') return name !== 'Income' && name !== 'Saving';
    return true;
  });

  let grandTotal = 0;

  filteredTxs.forEach(tx => {
    const budgetName = budgetMap[tx.budget_id]?.name;
    const amount = Number(tx.qty) || 0;
    
    if (typeFilter === 'All') {
      if (budgetName === 'Income') {
        grandTotal += amount;
      } else {
        grandTotal -= amount;
      }
    } else {
      grandTotal += amount;
    }
  });

  const exportExcel = () => {
    const data = filteredTxs.map(tx => ({
      Tanggal: tx.tanggal,
      Kategori: budgetMap[tx.budget_id]?.name || 'Unknown',
      Item: itemMap[tx.item_id] || 'Unknown',
      Nominal: Number(tx.qty) || 0,
      Catatan: tx.description
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Riwayat Transaksi");
    XLSX.writeFile(wb, `Riwayat_${startDate}_${endDate}.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(`Riwayat Transaksi (${startDate} s/d ${endDate})`, 14, 15);
    const tableData = filteredTxs.map(tx => [
      tx.tanggal,
      budgetMap[tx.budget_id]?.name || '',
      itemMap[tx.item_id] || '',
      "Rp " + (Number(tx.qty) || 0).toLocaleString('id-ID'),
      tx.description || '-'
    ]);
    doc.autoTable({
      startY: 20,
      head: [['Tanggal', 'Kategori', 'Item', 'Nominal', 'Catatan']],
      body: tableData,
    });
    doc.save(`Riwayat_${startDate}_${endDate}.pdf`);
  };

  let grandTotalIcon = "bi-wallet text-white";
  let grandTotalBg = "bg-primary";
  if (typeFilter === 'Income') {
    grandTotalIcon = "bi-graph-up-arrow text-white";
    grandTotalBg = "bg-success";
  } else if (typeFilter === 'Expense') {
    grandTotalIcon = "bi-graph-down-arrow text-white";
    grandTotalBg = "bg-danger";
  } else if (typeFilter === 'Saving') {
    grandTotalIcon = "bi-wallet2 text-white";
    grandTotalBg = "bg-info";
  }

  return (
    <div className="pb-5">
      <div className="card shadow-sm border-0 mb-4 rounded-4" style={{ background: '#108ee9', overflow: 'hidden' }}>
        <div className="card-body p-4 text-white position-relative">
          <div className="position-absolute" style={{ top: '-20px', right: '-20px', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
          <div className="position-absolute" style={{ bottom: '-30px', left: '-30px', width: '100px', height: '100px', background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
          <div className="position-relative z-1">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0"><i className="bi bi-clock-history me-2"></i>Riwayat Transaksi</h5>
              <div className="dropdown">
                <button className="btn btn-light rounded-circle shadow-sm p-0 d-flex align-items-center justify-content-center" type="button" data-bs-toggle="dropdown" style={{width: '35px', height: '35px'}}>
                  <i className="bi bi-three-dots-vertical text-dark"></i>
                </button>
                <ul className="dropdown-menu dropdown-menu-end border-0 shadow-lg rounded-4">
                  <li><button className="dropdown-item py-2 fw-bold text-success" onClick={exportExcel}><i className="bi bi-file-earmark-excel-fill me-2"></i> Export Excel</button></li>
                  <li><button className="dropdown-item py-2 fw-bold text-danger" onClick={exportPDF}><i className="bi bi-file-earmark-pdf-fill me-2"></i> Export PDF</button></li>
                </ul>
              </div>
            </div>
            
            <div className="row g-2">
              <div className="col-12">
                <label className="small opacity-75 mb-1">Filter</label>
                <select className="form-select form-select-sm border-0 bg-white bg-opacity-25 text-white" style={{colorScheme: 'dark'}} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                  <option value="All" className="text-dark">Semua Transaksi</option>
                  <option value="Income" className="text-dark">Pemasukan (Income)</option>
                  <option value="Expense" className="text-dark">Pengeluaran (Expense)</option>
                  <option value="Saving" className="text-dark">Tabungan (Saving)</option>
                </select>
              </div>
              <div className="col-6">
                <label className="small opacity-75 mb-1">Dari</label>
                <input type="date" className="form-control form-control-sm border-0 bg-white bg-opacity-25 text-white" style={{colorScheme: 'dark'}} value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="small opacity-75 mb-1">Sampai</label>
                <input type="date" className="form-control form-control-sm border-0 bg-white bg-opacity-25 text-white" style={{colorScheme: 'dark'}} value={endDate} onChange={e => setEndDate(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan Filter Transaksi */}
      <div className="card shadow-sm border-0 mb-4 rounded-4" style={{ background: '#f8f9fa' }}>
        <div className="card-body p-3 d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            <div className={`${grandTotalBg} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3 flex-shrink-0`} style={{ width: '40px', height: '40px' }}>
              <i className={`bi ${grandTotalIcon} fs-5`}></i>
            </div>
            <div>
              <small className="text-muted fw-bold d-block mb-1" style={{ fontSize: '0.75rem' }}>Grand Total {typeFilter !== 'All' ? `(${typeFilter})` : ''}</small>
              <h6 className={`fw-bold mb-0 ${typeFilter === 'All' && grandTotal < 0 ? 'text-danger' : 'text-dark'}`}>
                {showSaldo 
                  ? `${typeFilter === 'All' && grandTotal < 0 ? '-' : ''} Rp ${Math.abs(grandTotal).toLocaleString('id-ID')}` 
                  : 'Rp ••••••'}
              </h6>
            </div>
          </div>
          <i
            className={`bi ${showSaldo ? 'bi-eye-slash-fill' : 'bi-eye-fill'} text-muted fs-5`}
            style={{ cursor: 'pointer' }}
            onClick={() => setShowSaldo(!showSaldo)}
          ></i>
        </div>
      </div>

      <div className="riwayat-list px-1">
        {filteredTxs.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-journal-x text-muted opacity-25" style={{ fontSize: '3rem' }}></i>
            <p className="text-muted small mt-2">Tidak ada transaksi di rentang tanggal ini.</p>
          </div>
        ) : (
          filteredTxs.map(tx => {
            const isIncome = budgetMap[tx.budget_id]?.name === 'Income';
            const isSwiping = swipeState.id === tx.id;
            const swipeOffset = isSwiping ? Math.max(0, swipeState.currentX - swipeState.startX) : 0;
            
            return (
              <div key={tx.id} className="position-relative mb-3">
                {/* Background Delete Icon */}
                <div className="position-absolute w-100 h-100 rounded-4 d-flex align-items-center justify-content-start px-4 text-white shadow-sm" style={{ backgroundColor: '#dc3545', top: 0, left: 0, zIndex: 0, overflow: 'hidden', opacity: swipeOffset > 0 ? 1 : 0, transition: 'opacity 0.2s ease' }}>
                  <i className="bi bi-trash-fill fs-4"></i>
                  <span className="ms-2 fw-bold">Hapus</span>
                </div>
                
                {/* Foreground Card */}
                <div 
                  className="card border-0 rounded-4 shadow-sm hover-scale position-relative w-100" 
                  onClick={() => { if (!isSwiping || swipeOffset < 10) setSelectedTx(tx); }}
                  onTouchStart={(e) => handleTouchStart(e, tx.id)}
                  onTouchMove={(e) => handleTouchMove(e, tx.id)}
                  onTouchEnd={() => handleTouchEnd(tx.id, tx)}
                  style={{ 
                    cursor: 'pointer',
                    transform: `translateX(${swipeOffset}px)`,
                    transition: isSwiping ? 'none' : 'transform 0.3s ease',
                    zIndex: 1,
                    backgroundColor: '#fff'
                  }}
                >
                  <div className="card-body p-3 d-flex align-items-center">
                  <div className={`rounded-4 d-flex align-items-center justify-content-center me-3`} style={{ width: '50px', height: '50px', background: isIncome ? '#e8f5e9' : '#ffebee', flexShrink: 0 }}>
                    <i className={`bi fs-4 ${isIncome ? 'bi-graph-up-arrow text-success' : 'bi-graph-down-arrow text-danger'}`}></i>
                  </div>
                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <h6 className="fw-bold mb-1 text-dark text-truncate">{itemMap[tx.item_id] || 'Lainnya'}</h6>
                    <div className="d-flex flex-wrap align-items-center opacity-75 mb-1" style={{ fontSize: '0.75rem' }}>
                      <span className="text-nowrap me-2"><i className="bi bi-calendar-event me-1"></i>{tx.tanggal}</span>
                      <span className="text-nowrap"><i className="bi bi-wallet2 me-1"></i>{paymentMap[tx.payment_id]?.name || 'Cash'}</span>
                    </div>
                    {tx.description && <small className="text-muted d-block text-truncate" style={{ fontSize: '0.7rem' }}><i className="bi bi-card-text me-1"></i>{tx.description}</small>}
                  </div>
                  <div className="text-end ms-2 flex-shrink-0">
                    <div className={`fw-bold ${isIncome ? 'text-success' : 'text-danger'} text-nowrap`} style={{ fontSize: '0.6rem' }}>
                      {isIncome ? '+' : '-'} Rp {(Number(tx.qty) || 0).toLocaleString('id-ID')}
                    </div>
                    {tx.photo && (
                      <button type="button" className="btn btn-sm btn-light text-primary mt-1 border d-inline-flex align-items-center" style={{ fontSize: '0.7rem' }} onClick={(e) => { e.stopPropagation(); setSelectedImage(tx.photo); }}>
                        <i className="bi bi-image me-1"></i> Ada Struk
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
            );
          })
        )}
      </div>

      {selectedImage && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 1050 }} tabIndex="-1" onClick={() => setSelectedImage(null)}>
          <div className="modal-dialog modal-dialog-centered modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-content bg-transparent border-0">
              <div className="modal-header border-0 justify-content-end p-2">
                <button type="button" className="btn-close btn-close-white bg-dark rounded-circle" onClick={() => setSelectedImage(null)} style={{ padding: '0.5rem' }}></button>
              </div>
              <div className="modal-body text-center p-0">
                <img src={selectedImage} alt="Struk Transaksi" className="img-fluid rounded-4 shadow-lg" style={{ maxHeight: '80vh', objectFit: 'contain' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Transaksi */}
      {selectedTx && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1045 }} tabIndex="-1" onClick={() => setSelectedTx(null)}>
          <div className="modal-dialog modal-dialog-centered modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header border-0 pb-0 justify-content-between align-items-center">
                <h6 className="fw-bold mb-0">Detail Transaksi</h6>
                <button type="button" className="btn-close" onClick={() => setSelectedTx(null)}></button>
              </div>
              <div className="modal-body">
                <div className="text-center mb-4">
                  <div className={`rounded-circle d-inline-flex align-items-center justify-content-center mb-2`} style={{ width: '60px', height: '60px', background: budgetMap[selectedTx.budget_id]?.name === 'Income' ? '#e8f5e9' : '#ffebee' }}>
                    <i className={`bi fs-2 ${budgetMap[selectedTx.budget_id]?.name === 'Income' ? 'bi-graph-up-arrow text-success' : 'bi-graph-down-arrow text-danger'}`}></i>
                  </div>
                  <h4 className={`fw-bold ${budgetMap[selectedTx.budget_id]?.name === 'Income' ? 'text-success' : 'text-danger'}`}>
                    {budgetMap[selectedTx.budget_id]?.name === 'Income' ? '+' : '-'} Rp {(Number(selectedTx.qty) || 0).toLocaleString('id-ID')}
                  </h4>
                  <p className="text-muted small mb-0">{itemMap[selectedTx.item_id] || 'Lainnya'}</p>
                </div>
                
                <div className="bg-light rounded-3 p-3 mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted small">Tanggal</span>
                    <span className="fw-bold small">{selectedTx.tanggal}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted small">Kategori</span>
                    <span className="fw-bold small">{budgetMap[selectedTx.budget_id]?.name || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted small">Sumber Dana</span>
                    <div className="text-end">
                      <div className="fw-bold small">{paymentMap[selectedTx.payment_id]?.name || 'Cash'}</div>
                      {paymentMap[selectedTx.payment_id]?.atas_nama && (
                        <div className="text-muted" style={{fontSize: '0.7rem'}}>
                          A/N: {paymentMap[selectedTx.payment_id].atas_nama}
                        </div>
                      )}
                      {paymentMap[selectedTx.payment_id]?.norek && paymentMap[selectedTx.payment_id].norek !== "0" && (
                        <div className="text-muted" style={{fontSize: '0.7rem'}}>
                          No: {paymentMap[selectedTx.payment_id].norek}
                        </div>
                      )}
                    </div>
                  </div>
                  {selectedTx.description && (
                    <div className="d-flex justify-content-between">
                      <span className="text-muted small">Catatan</span>
                      <span className="fw-bold small text-end" style={{maxWidth: '60%'}}>{selectedTx.description}</span>
                    </div>
                  )}
                </div>

                {selectedTx.photo && (
                  <button className="btn btn-outline-primary w-100 rounded-3 mb-2 d-flex justify-content-center align-items-center" onClick={() => { setSelectedImage(selectedTx.photo); setSelectedTx(null); }}>
                    <i className="bi bi-image me-2"></i> Lihat Struk
                  </button>
                )}
                <button className="btn btn-light w-100 rounded-3 text-dark fw-bold" onClick={() => setSelectedTx(null)}>Tutup</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Riwayat;
