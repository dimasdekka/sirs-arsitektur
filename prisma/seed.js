const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = 'simrs_salt';
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

async function main() {
  console.log('Clearing existing data...');
  await prisma.tagihanItem.deleteMany({});
  await prisma.tagihan.deleteMany({});
  await prisma.resepItem.deleteMany({});
  await prisma.resep.deleteMany({});
  await prisma.rujukanPenunjang.deleteMany({});
  await prisma.rekamMedis.deleteMany({});
  await prisma.kunjungan.deleteMany({});
  await prisma.pasien.deleteMany({});
  await prisma.obat.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding Users...');
  const users = [
    { nama: 'Budi (Pendaftaran)', email: 'pendaftaran@harapansehat.com', role: 'admin_pendaftaran', password: hashPassword('pendaftaran123') },
    { nama: 'Dr. Hendra, Sp.PD', email: 'dokter@harapansehat.com', role: 'dokter', password: hashPassword('dokter123') },
    { nama: 'Suster Rini', email: 'perawat@harapansehat.com', role: 'perawat', password: hashPassword('perawat123') },
    { nama: 'Apoteker Sarah', email: 'apoteker@harapansehat.com', role: 'apoteker', password: hashPassword('apoteker123') },
    { nama: 'Kasir Rina', email: 'kasir@harapansehat.com', role: 'kasir', password: hashPassword('kasir123') },
    { nama: 'Direktur Joko', email: 'manajemen@harapansehat.com', role: 'manajemen', password: hashPassword('manajemen123') },
    { nama: 'Super Admin IT', email: 'superadmin@harapansehat.com', role: 'superadmin', password: hashPassword('admin123') }
  ];

  const createdUsers = {};
  for (const u of users) {
    const user = await prisma.user.create({ data: u });
    createdUsers[u.role] = user;
  }

  console.log('Seeding Master Obat...');
  const obats = [
    { nama_obat: 'Paracetamol 500mg', satuan: 'tablet', stok: 500, harga: 1000 },
    { nama_obat: 'Amoxicillin 500mg', satuan: 'tablet', stok: 200, harga: 2500 },
    { nama_obat: 'Ibuprofen 400mg', satuan: 'tablet', stok: 300, harga: 1800 },
    { nama_obat: 'Cetirizine 10mg', satuan: 'tablet', stok: 150, harga: 1500 },
    { nama_obat: 'OBH Sirup 100ml', satuan: 'botol', stok: 80, harga: 15000 },
    { nama_obat: 'Antasida Doen', satuan: 'tablet', stok: 400, harga: 800 },
    { nama_obat: 'Metformin 500mg', satuan: 'tablet', stok: 300, harga: 1200 },
    { nama_obat: 'Amlodipine 5mg', satuan: 'tablet', stok: 250, harga: 1000 }
  ];

  const createdObats = [];
  for (const o of obats) {
    const obat = await prisma.obat.create({ data: o });
    createdObats.push(obat);
  }

  console.log('Seeding Pasien...');
  const pasiens = [
    { no_rm: 'RM-000001', nama: 'Budi Santoso', nik: '3171011205850001', tgl_lahir: new Date('1985-05-12'), jenis_kelamin: 'Laki-laki', alamat: 'Jl. Merdeka No. 10, Jakarta Pusat', no_bpjs: '0001234567890' },
    { no_rm: 'RM-000002', nama: 'Siti Aminah', nik: '3171022311900002', tgl_lahir: new Date('1990-11-23'), jenis_kelamin: 'Perempuan', alamat: 'Jl. Mawar No. 4, Jakarta Barat', no_bpjs: null },
    { no_rm: 'RM-000003', nama: 'Ahmad Hidayat', nik: '3171030808780003', tgl_lahir: new Date('1978-08-08'), jenis_kelamin: 'Laki-laki', alamat: 'Jl. Melati No. 15, Jakarta Selatan', no_bpjs: '0009876543210' },
    { no_rm: 'RM-000004', nama: 'Dewi Lestari', nik: '3171044402950004', tgl_lahir: new Date('1995-02-14'), jenis_kelamin: 'Perempuan', alamat: 'Jl. Kenanga No. 8, Jakarta Timur', no_bpjs: '0001122334455' }
  ];

  const createdPasiens = [];
  for (const p of pasiens) {
    const pasien = await prisma.pasien.create({ data: p });
    createdPasiens.push(pasien);
  }

  console.log('Seeding Kunjungan, RME, Resep, & Tagihan (History)...');
  // Kunjungan 1: Budi Santoso (Selesai & Lunas)
  const k1 = await prisma.kunjungan.create({
    data: {
      pasien_id: createdPasiens[0].id,
      jenis: 'rajal',
      status: 'selesai',
      tgl_kunjungan: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      dokter_id: createdUsers['dokter'].id
    }
  });

  await prisma.rekamMedis.create({
    data: {
      kunjungan_id: k1.id,
      anamnesis: 'Pasien mengeluh pusing dan demam sejak 2 hari yang lalu.',
      diagnosis: 'Febris (Demam) & Cephalgia (Sakit Kepala)',
      catatan_dokter: 'Istirahat cukup, minum air putih minimal 2 liter per hari.',
      created_by: createdUsers['dokter'].id
    }
  });

  const resep1 = await prisma.resep.create({
    data: {
      kunjungan_id: k1.id,
      dokter_id: createdUsers['dokter'].id,
      status: 'diserahkan'
    }
  });

  await prisma.resepItem.create({
    data: { resep_id: resep1.id, obat_id: createdObats[0].id, jumlah: 10 } // Paracetamol
  });
  await prisma.resepItem.create({
    data: { resep_id: resep1.id, obat_id: createdObats[1].id, jumlah: 10 } // Amoxicillin
  });

  const tagihan1 = await prisma.tagihan.create({
    data: {
      kunjungan_id: k1.id,
      total: 85000,
      metode_bayar: 'bpjs',
      status: 'lunas'
    }
  });

  await prisma.tagihanItem.createMany({
    data: [
      { tagihan_id: tagihan1.id, deskripsi: 'Jasa Konsultasi Dokter Spesialis', jumlah: 1, harga: 50000 },
      { tagihan_id: tagihan1.id, deskripsi: 'Paracetamol 500mg (10 tablet)', jumlah: 1, harga: 10000 },
      { tagihan_id: tagihan1.id, deskripsi: 'Amoxicillin 500mg (10 tablet)', jumlah: 1, harga: 25000 }
    ]
  });

  // Kunjungan 2: Siti Aminah (Selesai, resep diserahkan, tagihan lunas)
  const k2 = await prisma.kunjungan.create({
    data: {
      pasien_id: createdPasiens[1].id,
      jenis: 'rajal',
      status: 'selesai',
      tgl_kunjungan: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      dokter_id: createdUsers['dokter'].id
    }
  });

  await prisma.rekamMedis.create({
    data: {
      kunjungan_id: k2.id,
      anamnesis: 'Nyeri perut sebelah bawah setelah makan makanan pedas.',
      diagnosis: 'Dispepsia (Maag)',
      catatan_dokter: 'Hindari makanan pedas dan asam selama 1 minggu.',
      created_by: createdUsers['dokter'].id
    }
  });

  const resep2 = await prisma.resep.create({
    data: {
      kunjungan_id: k2.id,
      dokter_id: createdUsers['dokter'].id,
      status: 'diserahkan'
    }
  });

  await prisma.resepItem.create({
    data: { resep_id: resep2.id, obat_id: createdObats[5].id, jumlah: 12 } // Antasida
  });

  const tagihan2 = await prisma.tagihan.create({
    data: {
      kunjungan_id: k2.id,
      total: 59600,
      metode_bayar: 'tunai',
      status: 'lunas'
    }
  });

  await prisma.tagihanItem.createMany({
    data: [
      { tagihan_id: tagihan2.id, deskripsi: 'Jasa Konsultasi Dokter Spesialis', jumlah: 1, harga: 50000 },
      { tagihan_id: tagihan2.id, deskripsi: 'Antasida Doen (12 tablet)', jumlah: 1, harga: 9600 }
    ]
  });

  // Kunjungan 3: Ahmad Hidayat (Status antrean)
  await prisma.kunjungan.create({
    data: {
      pasien_id: createdPasiens[2].id,
      jenis: 'igd',
      status: 'antrean',
      tgl_kunjungan: new Date(),
      dokter_id: createdUsers['dokter'].id
    }
  });

  // Kunjungan 4: Dewi Lestari (Status diperiksa - RME terisi, resep pending, tagihan pending)
  const k4 = await prisma.kunjungan.create({
    data: {
      pasien_id: createdPasiens[3].id,
      jenis: 'rajal',
      status: 'diperiksa',
      tgl_kunjungan: new Date(),
      dokter_id: createdUsers['dokter'].id
    }
  });

  await prisma.rekamMedis.create({
    data: {
      kunjungan_id: k4.id,
      anamnesis: 'Batuk berdahak disertai pilek.',
      diagnosis: 'ISPA (Infeksi Saluran Pernapasan Akut)',
      catatan_dokter: 'Minum air hangat, hindari es.',
      created_by: createdUsers['dokter'].id
    }
  });

  const resep4 = await prisma.resep.create({
    data: {
      kunjungan_id: k4.id,
      dokter_id: createdUsers['dokter'].id,
      status: 'pending'
    }
  });

  await prisma.resepItem.create({
    data: { resep_id: resep4.id, obat_id: createdObats[4].id, jumlah: 1 } // OBH Sirup
  });
  await prisma.resepItem.create({
    data: { resep_id: resep4.id, obat_id: createdObats[3].id, jumlah: 10 } // Cetirizine
  });

  const tagihan4 = await prisma.tagihan.create({
    data: {
      kunjungan_id: k4.id,
      total: 80000, // 50000 + 15000 + 15000
      metode_bayar: 'tunai',
      status: 'pending'
    }
  });

  await prisma.tagihanItem.createMany({
    data: [
      { tagihan_id: tagihan4.id, deskripsi: 'Jasa Konsultasi Dokter Spesialis', jumlah: 1, harga: 50000 },
      { tagihan_id: tagihan4.id, deskripsi: 'OBH Sirup 100ml (1 botol)', jumlah: 1, harga: 15000 },
      { tagihan_id: tagihan4.id, deskripsi: 'Cetirizine 10mg (10 tablet)', jumlah: 1, harga: 15000 }
    ]
  });

  console.log('Database seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
