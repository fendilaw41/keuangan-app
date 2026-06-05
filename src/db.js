import Dexie from 'dexie';

export const db = new Dexie('KeuanganAppDB');

db.version(1).stores({
  users: '++id, name, email, password',
  budgets: '++id, name, keterangan',
  items: '++id, nama_item, keterangan',
  payments: '++id, name, norek, atas_nama',
  transactions: '++id, tanggal, budget_id, payment_id, item_id, qty, description, photo'
});

db.on('ready', async () => {
  const usersCount = await db.users.count();
  if (usersCount === 0) {
    await db.users.bulkAdd([
      {
            "name": "admin",
            "email": "admin@gmail.com",
            "password": "admin"
      },
      {
            "name": "fendi",
            "email": "fendi@gmail.com",
            "password": "password"
      },
      {
            "name": "titin",
            "email": "titin@gmail.com",
            "password": "password"
      }
]);
  }

  const budgetCount = await db.budgets.count();
  if (budgetCount === 0) {
    await db.budgets.bulkAdd([
      {
            "name": "Income",
            "keterangan": "Uang Masuk"
      },
      {
            "name": "Fix Expense",
            "keterangan": "Belanja Bulanan"
      },
      {
            "name": "Variable Expense",
            "keterangan": "Kebutuhan Tak Terduga"
      },
      {
            "name": "Saving",
            "keterangan": "Uang Simpan"
      }
]);
  }

  const itemCount = await db.items.count();
  if (itemCount === 0) {
    await db.items.bulkAdd([
      {
            "nama_item": "PLN Listrik",
            "keterangan": "GRAND VILLA"
      },
      {
            "nama_item": "PLN Listrik",
            "keterangan": "RUMAH BOJONG"
      },
      {
            "nama_item": "PLN Listrik",
            "keterangan": "RUMAH TEGAL"
      },
      {
            "nama_item": "Beras",
            "keterangan": "10kg"
      },
      {
            "nama_item": "Gas",
            "keterangan": "3kg"
      },
      {
            "nama_item": "Gas",
            "keterangan": "12kg"
      },
      {
            "nama_item": "Air PDAM",
            "keterangan": "13 kubik"
      },
      {
            "nama_item": "Air Minum Vit",
            "keterangan": "2 Galon Vit"
      },
      {
            "nama_item": "Air Minum Aqua",
            "keterangan": "2 Galon Aqua"
      },
      {
            "nama_item": "Kuota XL",
            "keterangan": "Suami 100rb"
      },
      {
            "nama_item": "Kuota XL",
            "keterangan": "Istri 100rb"
      },
      {
            "nama_item": "Pulsa",
            "keterangan": "100rb"
      },
      {
            "nama_item": "Bayar MyRepublic",
            "keterangan": "Internet"
      },
      {
            "nama_item": "Gaji Pegawai",
            "keterangan": "Bibi Sumyati"
      },
      {
            "nama_item": "Beli Sayur",
            "keterangan": "Kang Sayur"
      },
      {
            "nama_item": "Jajan Keenan",
            "keterangan": "Indomaret/Alfamaret"
      },
      {
            "nama_item": "Jajan Garvi",
            "keterangan": "Indomaret/Alfamaret"
      },
      {
            "nama_item": "Jajan Ayah",
            "keterangan": "Indomaret/Alfamaret"
      },
      {
            "nama_item": "Jajan Istri",
            "keterangan": "Indomaret/Alfamaret"
      },
      {
            "nama_item": "Jajan Keenan Online",
            "keterangan": "Grab/Gojek"
      },
      {
            "nama_item": "Jajan Garvi Online",
            "keterangan": "Grab/Gojek"
      },
      {
            "nama_item": "Jajan Ayah Online",
            "keterangan": "Grab/Gojek"
      },
      {
            "nama_item": "Jajan Istri Online",
            "keterangan": "Grab/Gojek"
      },
      {
            "nama_item": "Beli Bensin",
            "keterangan": "Pom Bensin"
      },
      {
            "nama_item": "Bayar KREDIVO",
            "keterangan": "Beli online"
      },
      {
            "nama_item": "Bayar Cluster",
            "keterangan": "Grand Villa"
      },
      {
            "nama_item": "Bayar Mobil",
            "keterangan": "Ertiga Sport"
      },
      {
            "nama_item": "Bayar Rumah",
            "keterangan": "Si tua"
      },
      {
            "nama_item": "Kasih Orang tua",
            "keterangan": "Transfer/Cash"
      },
      {
            "nama_item": "Beli Kran",
            "keterangan": "Dadakan"
      },
      {
            "nama_item": "Pajak Kendaraan Mobil",
            "keterangan": "Motor"
      },
      {
            "nama_item": "Pajak Kendaraan Motor",
            "keterangan": "Mobil"
      },
      {
            "nama_item": "Beli Sabun Mandi",
            "keterangan": "Sabun Mandi/Cuci"
      },
      {
            "nama_item": "Service Kendaraan Motor",
            "keterangan": "Motor"
      },
      {
            "nama_item": "Service Kendaraan Mobil",
            "keterangan": "Mobil"
      },
      {
            "nama_item": "Service AC",
            "keterangan": "Kang AC"
      },
      {
            "nama_item": "Potong Rambut Keenan",
            "keterangan": "Kang Cukur"
      },
      {
            "nama_item": "Potong Rambut Garvi",
            "keterangan": "Kang Cukur"
      },
      {
            "nama_item": "Potong Rambut Ayah",
            "keterangan": "Kang Cukur"
      },
      {
            "nama_item": "Potong Rambut Istri",
            "keterangan": "Kang Cukur"
      },
      {
            "nama_item": "Belanja Bulanan Superindo",
            "keterangan": "Superindo"
      },
      {
            "nama_item": "Belanja Bulanan Online",
            "keterangan": "Online"
      },
      {
            "nama_item": "Belanja Bulanan Alfamart/Indomart",
            "keterangan": "Alfamart/Indomart"
      },
      {
            "nama_item": "Belanja Mall",
            "keterangan": "Mall"
      },
      {
            "nama_item": "Jalan Jalan Mall",
            "keterangan": "Mall"
      },
      {
            "nama_item": "Pulang Kampung Non Transportasi",
            "keterangan": "Mudik"
      },
      {
            "nama_item": "Pulang Kampung Transportasi",
            "keterangan": "Pulang Kampung"
      },
      {
            "nama_item": "Kebutuhan Keenan Online",
            "keterangan": "Shopee/Tokopedia"
      },
      {
            "nama_item": "Kebutuhan Garvi Online",
            "keterangan": "Shopee/Tokopedia"
      },
      {
            "nama_item": "Kebutuhan Ayah Online",
            "keterangan": "Shopee/Tokopedia"
      },
      {
            "nama_item": "Kebutuhan Istri Online",
            "keterangan": "Shopee/Tokopedia"
      },
      {
            "nama_item": "Kebutuhan Rumah",
            "keterangan": "Shopee/Tokopedia"
      },
      {
            "nama_item": "Transportasi Keenan",
            "keterangan": "Grab/Gojek"
      },
      {
            "nama_item": "Transportasi Garvi",
            "keterangan": "Grab/Gojek"
      },
      {
            "nama_item": "Transportasi Ayah",
            "keterangan": "KRL + Grab/Gojek"
      },
      {
            "nama_item": "Transportasi Istri",
            "keterangan": "Grab/Gojek"
      }
]);
  }

  const paymentCount = await db.payments.count();
  if (paymentCount === 0) {
    await db.payments.bulkAdd([
      {
            "name": "Shopee Pay",
            "norek": "087853131099",
            "atas_nama": "Muhamad Efendy Ray"
      },
      {
            "atas_nama": "Muhamad Efendy Ray",
            "name": "Cash",
            "norek": "0"
      },
      {
            "name": "KREDIVO",
            "norek": "0",
            "atas_nama": "Muhamad Efendy Ray"
      },
      {
            "atas_nama": "Titin Nur Afiah",
            "name": "Cash",
            "norek": "0"
      },
      {
            "name": "Shopee Pay",
            "norek": "087879575622",
            "atas_nama": "Titin Nur Afiah"
      },
      {
            "name": "OCBC",
            "norek": "107810127228",
            "atas_nama": "Titin Nur Afiah"
      },
      {
            "name": "BRI",
            "norek": "606301041762532",
            "atas_nama": "Titin Nur Afiah"
      },
      {
            "name": "KREDIVO",
            "norek": "0",
            "atas_nama": "Titin Nur Afiah"
      }
]);
  }
});

db.open();
