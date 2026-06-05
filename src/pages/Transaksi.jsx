import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { useState } from 'react';
import toast from 'react-hot-toast';

const Transaksi = () => {
  
  const budgets = useLiveQuery(() => db.budgets.orderBy('name').toArray());
  const payments = useLiveQuery(() => db.payments.orderBy('name').toArray());
  const items = useLiveQuery(() => db.items.orderBy('nama_item').toArray());

  const todayStr = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    tanggal: todayStr,
    budget_id: '',
    payment_id: '',
    item_id: '',
    qty: '',
    description: '',
    photo: '' // base64
  });

  const [preview, setPreview] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  
  const [newBudget, setNewBudget] = useState({ name: '', keterangan: '' });
  const [newPayment, setNewPayment] = useState({ name: '', atas_nama: '', no_rekening: '' });
  const [newItem, setNewItem] = useState({ nama_item: '', keterangan: '' });

  const handleSaveMaster = async () => {
    try {
      if (modalType === 'budget') {
        if(!newBudget.name) return toast.error('Nama wajib diisi');
        const id = await db.budgets.add({ name: newBudget.name, keterangan: newBudget.keterangan });
        setFormData({...formData, budget_id: String(id)});
        setNewBudget({ name: '', keterangan: '' });
      } else if (modalType === 'payment') {
        if(!newPayment.name) return toast.error('Nama wajib diisi');
        const id = await db.payments.add({ name: newPayment.name, atas_nama: newPayment.atas_nama, no_rekening: newPayment.no_rekening });
        setFormData({...formData, payment_id: String(id)});
        setNewPayment({ name: '', atas_nama: '', no_rekening: '' });
      } else if (modalType === 'item') {
        if(!newItem.nama_item) return toast.error('Nama wajib diisi');
        const id = await db.items.add({ nama_item: newItem.nama_item, keterangan: newItem.keterangan });
        setFormData({...formData, item_id: String(id)});
        setNewItem({ nama_item: '', keterangan: '' });
      }
      setShowModal(false);
      toast.success('Data berhasil ditambahkan!');
    } catch (e) {
      toast.error('Gagal menambahkan data');
      console.error(e);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photo: reader.result });
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.budget_id || !formData.payment_id || !formData.item_id || !formData.qty) {
      toast.error('Harap isi semua kolom wajib!');
      return;
    }

    try {
      await db.transactions.add({
        ...formData,
        budget_id: Number(formData.budget_id),
        payment_id: Number(formData.payment_id),
        item_id: Number(formData.item_id),
        qty: Number(formData.qty)
      });
      toast.success('Transaksi berhasil disimpan!');
      
      // Reset form
      setFormData({
        tanggal: todayStr,
        budget_id: '',
        payment_id: '',
        item_id: '',
        qty: '',
        description: '',
        photo: ''
      });
      setPreview(null);
      
      // Optional: navigate to report or home
      // navigate('/');
    } catch (error) {
      toast.error('Gagal menyimpan transaksi');
      console.error(error);
    }
  };

  return (
    <div className="card shadow-sm mb-5 border-0" style={{ borderRadius: '24px', overflow: 'hidden' }}>
      <div className="text-white p-4 text-center position-relative" style={{ background: '#108ee9' }}>
        <div className="position-absolute" style={{ top: '-20px', right: '-20px', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
        <div className="position-absolute" style={{ bottom: '-30px', left: '-30px', width: '100px', height: '100px', background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
        <div className="position-relative z-1">
          <div className="bg-white bg-opacity-25 rounded-circle d-inline-flex align-items-center justify-content-center mb-2 shadow-sm" style={{ width: '54px', height: '54px' }}>
            <i className="bi bi-receipt-cutoff text-white fs-3"></i>
          </div>
          <h5 className="fw-bold mb-1" style={{ letterSpacing: '0.5px' }}>Transaksi Baru</h5>
          <small className="opacity-75">Catat pemasukan atau pengeluaran</small>
        </div>
      </div>
      <div className="card-body p-4 bg-light">
        <form onSubmit={handleSubmit}>
          
          <div className="mb-2 bg-white p-3 rounded-4 shadow-sm">
            <label className="form-label small fw-bold text-muted px-1 mb-1">Tanggal Transaksi</label>
            <div className="input-group">
              <span className="input-group-text bg-light border-0 rounded-start-4"><i className="bi bi-calendar-event text-muted"></i></span>
              <input type="date" className="form-control border-0 bg-light rounded-end-4 fw-bold text-muted" value={formData.tanggal} disabled />
            </div>
          </div>

          <div className="row g-3 mb-2">
            <div className="col-12 col-md-6">
              <div className="bg-white p-3 rounded-4 shadow-sm h-100">
                <div className="d-flex align-items-center mb-1">
                  <label className="form-label small fw-bold text-muted px-1 mb-0 flex-grow-1">Kategori Budget <span className="text-danger">*</span></label>
                  <button type="button" className="btn btn-sm btn-light rounded-circle p-0 d-flex align-items-center justify-content-center text-primary shadow-sm" style={{width: '22px', height: '22px'}} onClick={() => { setModalType('budget'); setShowModal(true); }}>
                    <i className="bi bi-plus"></i>
                  </button>
                </div>
                <select className="form-select border-0 bg-light rounded-3 py-2 fw-bold" value={formData.budget_id} onChange={(e) => setFormData({...formData, budget_id: e.target.value})} required>
                  <option value="" disabled>Pilih Budget...</option>
                  {budgets?.map(b => (
                    <option key={b.id} value={b.id}>{b.name} - {b.keterangan}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-12 col-md-6">
              <div className="bg-white p-3 rounded-4 shadow-sm h-100">
                <div className="d-flex align-items-center mb-1">
                  <label className="form-label small fw-bold text-muted px-1 mb-0 flex-grow-1">Sumber Dana <span className="text-danger">*</span></label>
                  <button type="button" className="btn btn-sm btn-light rounded-circle p-0 d-flex align-items-center justify-content-center text-primary shadow-sm" style={{width: '22px', height: '22px'}} onClick={() => { setModalType('payment'); setShowModal(true); }}>
                    <i className="bi bi-plus"></i>
                  </button>
                </div>
                <select className="form-select border-0 bg-light rounded-3 py-2 fw-bold" value={formData.payment_id} onChange={(e) => setFormData({...formData, payment_id: e.target.value})} required>
                  <option value="" disabled>Pilih Sumber Dana...</option>
                  {payments?.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.atas_nama})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mb-2 bg-white p-3 rounded-4 shadow-sm">
            <div className="d-flex align-items-center mb-1">
              <label className="form-label small fw-bold text-muted px-1 mb-0 flex-grow-1">Item Keperluan <span className="text-danger">*</span></label>
              <button type="button" className="btn btn-sm btn-light rounded-circle p-0 d-flex align-items-center justify-content-center text-primary shadow-sm" style={{width: '22px', height: '22px'}} onClick={() => { setModalType('item'); setShowModal(true); }}>
                <i className="bi bi-plus"></i>
              </button>
            </div>
            <select className="form-select border-0 bg-light rounded-3 py-2 fw-bold" value={formData.item_id} onChange={(e) => setFormData({...formData, item_id: e.target.value})} required>
              <option value="" disabled>Pilih Item...</option>
              {items?.map(i => (
                <option key={i.id} value={i.id}>{i.nama_item} - {i.keterangan}</option>
              ))}
            </select>
          </div>

          <div className="mb-2 bg-white p-3 rounded-4 shadow-sm">
            <label className="form-label small fw-bold text-muted px-1 mb-1">Nominal (Rp) <span className="text-danger">*</span></label>
            <div className="input-group">
              <span className="input-group-text bg-light border-0 rounded-start-4 fw-bold">Rp</span>
              <input type="number" className="form-control border-0 bg-light rounded-end-4 fw-bold" placeholder="0" value={formData.qty} onChange={(e) => setFormData({...formData, qty: e.target.value})} required min="1" />
            </div>
            <div className="d-flex flex-wrap gap-2 mt-3">
              {[20000, 50000, 100000, 200000, 500000, 1000000].map(val => (
                <button type="button" key={val} className="btn btn-outline-primary btn-sm rounded-pill flex-grow-1 fw-bold" style={{ fontSize: '0.75rem', padding: '6px 0' }} onClick={() => setFormData({...formData, qty: val})}>
                  {val >= 1000000 ? `${val/1000000} Jt` : `${val/1000} Rb`}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-2 bg-white p-3 rounded-4 shadow-sm">
            <label className="form-label small fw-bold text-muted px-1 mb-1">Catatan / Deskripsi</label>
            <textarea className="form-control border-0 bg-light rounded-3" rows="2" placeholder="Tulis catatan transaksi..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
          </div>

          <div className="mb-2 bg-white p-3 rounded-4 shadow-sm text-center">
            <label className="form-label small fw-bold text-muted px-1 mb-2 d-block text-start">Bukti Foto / Struk</label>
            
            <input type="file" id="photoInput" className="d-none" accept="image/*" onChange={handleImageChange} />
            
            {!preview ? (
              <label htmlFor="photoInput" className="d-flex flex-column align-items-center justify-content-center border-dashed rounded-4 p-4 w-100 transition-all hover-scale" style={{ border: '2px dashed #ccc', cursor: 'pointer', background: '#f8f9fa' }}>
                <div className="bg-white rounded-circle shadow-sm d-flex align-items-center justify-content-center mb-2" style={{ width: '50px', height: '50px' }}>
                  <i className="bi bi-camera-fill fs-4 text-primary"></i>
                </div>
                <span className="small fw-bold text-muted mt-2">Ambil Foto / Upload</span>
              </label>
            ) : (
              <div className="position-relative d-inline-block rounded-4 overflow-hidden shadow-sm">
                <img src={preview} alt="Preview" className="img-fluid rounded-4" style={{ maxHeight: '200px', objectFit: 'cover' }} />
                <button type="button" className="btn btn-danger btn-sm position-absolute top-0 end-0 m-2 rounded-circle" onClick={() => { setPreview(null); setFormData({...formData, photo: ''}); }} style={{ width: '30px', height: '30px', padding: 0 }}>
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>
            )}
          </div>

          <button type="submit" className="btn w-100 btn-lg shadow-sm rounded-pill py-3 fw-bold mt-2 text-white hover-scale" style={{ background: '#108ee9' }}>
            <i className="bi bi-check-circle-fill me-2"></i> SIMPAN TRANSAKSI
          </button>
        </form>
      </div>

      {showModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h6 className="modal-title fw-bold">
                  {modalType === 'budget' && 'Tambah Kategori Budget'}
                  {modalType === 'payment' && 'Tambah Sumber Dana'}
                  {modalType === 'item' && 'Tambah Item Keperluan'}
                </h6>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                {modalType === 'budget' && (
                  <>
                    <div className="mb-3">
                      <label className="small text-muted fw-bold mb-1">Nama Budget</label>
                      <input type="text" className="form-control bg-light border-0 rounded-3 py-2" value={newBudget.name} onChange={e => setNewBudget({...newBudget, name: e.target.value})} placeholder="Contoh: Operasional" />
                    </div>
                    <div className="mb-2">
                      <label className="small text-muted fw-bold mb-1">Keterangan</label>
                      <input type="text" className="form-control bg-light border-0 rounded-3 py-2" value={newBudget.keterangan} onChange={e => setNewBudget({...newBudget, keterangan: e.target.value})} placeholder="Contoh: Biaya harian" />
                    </div>
                  </>
                )}
                {modalType === 'payment' && (
                  <>
                    <div className="mb-3">
                      <label className="small text-muted fw-bold mb-1">Nama Bank / E-Wallet</label>
                      <input type="text" className="form-control bg-light border-0 rounded-3 py-2" value={newPayment.name} onChange={e => setNewPayment({...newPayment, name: e.target.value})} placeholder="Contoh: BCA" />
                    </div>
                    <div className="mb-3">
                      <label className="small text-muted fw-bold mb-1">Atas Nama</label>
                      <input type="text" className="form-control bg-light border-0 rounded-3 py-2" value={newPayment.atas_nama} onChange={e => setNewPayment({...newPayment, atas_nama: e.target.value})} placeholder="Contoh: Budi" />
                    </div>
                    <div className="mb-2">
                      <label className="small text-muted fw-bold mb-1">No Rekening</label>
                      <input type="text" className="form-control bg-light border-0 rounded-3 py-2" value={newPayment.no_rekening} onChange={e => setNewPayment({...newPayment, no_rekening: e.target.value})} placeholder="Contoh: 1234567890" />
                    </div>
                  </>
                )}
                {modalType === 'item' && (
                  <>
                    <div className="mb-3">
                      <label className="small text-muted fw-bold mb-1">Nama Item</label>
                      <input type="text" className="form-control bg-light border-0 rounded-3 py-2" value={newItem.nama_item} onChange={e => setNewItem({...newItem, nama_item: e.target.value})} placeholder="Contoh: Listrik" />
                    </div>
                    <div className="mb-2">
                      <label className="small text-muted fw-bold mb-1">Keterangan</label>
                      <input type="text" className="form-control bg-light border-0 rounded-3 py-2" value={newItem.keterangan} onChange={e => setNewItem({...newItem, keterangan: e.target.value})} placeholder="Contoh: Tagihan bulanan" />
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-primary w-100 rounded-pill fw-bold py-2" onClick={handleSaveMaster}>Simpan Data</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transaksi;
