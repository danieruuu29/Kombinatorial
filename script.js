// ===== Navigasi menu =====
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.target).classList.add('active');
    window.scrollTo(0, 0);
  });
});

// ===== Fungsi kombinatorial (BigInt agar angka besar tetap akurat) =====
function fakt(n) { let h = 1n; for (let i = 2n; i <= BigInt(n); i++) h *= i; return h; }
function perm(n, r) { let h = 1n; for (let i = 0; i < r; i++) h *= BigInt(n - i); return h; }
function komb(n, r) { return perm(n, r) / fakt(r); }
const fmt = x => x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ===== Segitiga Pascal (menu teori) =====
(function () {
  let baris = [1], teks = '';
  for (let i = 0; i < 7; i++) {
    teks += baris.join('   ') + '\n';
    baris = [1, ...baris.slice(1).map((v, k) => v + baris[k]), 1];
  }
  document.getElementById('pascal').textContent = teks;
})();

// ===== Kalkulator =====
const MODE = {
  fakt: {
    nama: 'Faktorial (n!)', input: ['n'], hitung([n]) {
      return { rumus: `${n}!`, hasil: fakt(n) };
    }
  },
  perm: {
    nama: 'Permutasi P(n, r)', input: ['n', 'r'], hitung([n, r]) {
      if (r > n) throw 'r tidak boleh lebih besar dari n.';
      return { rumus: `P(${n},${r}) = ${n}! / (${n}-${r})!`, hasil: perm(n, r) };
    }
  },
  komb: {
    nama: 'Kombinasi C(n, r)', input: ['n', 'r'], hitung([n, r]) {
      if (r > n) throw 'r tidak boleh lebih besar dari n.';
      return { rumus: `C(${n},${r}) = ${n}! / ((${n}-${r})! ${r}!)`, hasil: komb(n, r) };
    }
  },
  unsur: {
    nama: 'Permutasi dengan unsur sama', input: ['n', 'daftar'], hitung([n, daftar]) {
      const ks = daftar.split(',').map(s => parseInt(s.trim(), 10));
      if (ks.some(k => isNaN(k) || k < 1)) throw 'Isi n₁, n₂, ... dengan bilangan bulat positif, dipisah koma.';
      const jml = ks.reduce((a, b) => a + b, 0);
      if (jml > n) throw `Jumlah n₁+n₂+... (${jml}) tidak boleh melebihi n (${n}).`;
      const bagi = ks.reduce((a, k) => a * fakt(k), 1n);
      return { rumus: `${n}! / (${ks.map(k => k + '!').join(' × ')})`, hasil: fakt(n) / bagi };
    }
  },
  siklis: {
    nama: 'Permutasi siklis (melingkar)', input: ['n'], hitung([n]) {
      if (n < 1) throw 'n minimal 1.';
      return { rumus: `(${n}-1)! = ${n - 1}!`, hasil: fakt(n - 1) };
    }
  },
  ulang: {
    nama: 'Kombinasi dengan pengulangan', input: ['n', 'r'], hitung([n, r]) {
      if (n < 1) throw 'n minimal 1.';
      return { rumus: `C(${n}+${r}-1, ${r}) = C(${n + r - 1}, ${r})`, hasil: komb(n + r - 1, r) };
    }
  },
  binom: {
    nama: 'Ekspansi Binomium Newton (a+b)ⁿ', input: ['n'], hitung([n]) {
      if (n > 20) throw 'Untuk tampilan, n maksimal 20.';
      const suku = [];
      for (let r = 0; r <= n; r++) {
        const k = komb(n, r), pa = n - r;
        const a = pa === 0 ? '' : (pa === 1 ? 'a' : `a<sup>${pa}</sup>`);
        const b = r === 0 ? '' : (r === 1 ? 'b' : `b<sup>${r}</sup>`);
        suku.push(`${k === 1n && (a || b) ? '' : k}${a}${b}`);
      }
      return { rumus: `(a+b)<sup>${n}</sup>`, teks: suku.join(' + ') };
    }
  }
};
const LABEL = { n: 'Nilai n', r: 'Nilai r', daftar: 'Jumlah unsur yang sama (n₁, n₂, ... dipisah koma, contoh: 2,3,2)' };

const selMode = document.getElementById('mode'), boxInput = document.getElementById('inputs'),
  boxHasil = document.getElementById('hasil');
Object.keys(MODE).forEach(k => selMode.add(new Option(MODE[k].nama, k)));

function renderInput() {
  boxInput.innerHTML = MODE[selMode.value].input.map(f =>
    `<label for="f-${f}">${LABEL[f]}</label><input id="f-${f}" ${f === 'daftar' ? 'type="text" placeholder="2,3,2"' : 'type="number" min="0" step="1"'}>`).join('');
  boxHasil.hidden = true;
}
selMode.addEventListener('change', renderInput);
renderInput();

function hitung() {
  const m = MODE[selMode.value];
  boxHasil.hidden = false; boxHasil.className = 'hasil';
  try {
    const nilai = m.input.map(f => {
      const v = document.getElementById('f-' + f).value.trim();
      if (v === '') throw 'Semua kolom wajib diisi.';
      if (f === 'daftar') return v;
      const x = Number(v);
      if (!Number.isInteger(x) || x < 0) throw 'Masukkan bilangan bulat tidak negatif.';
      if (x > 500) throw 'Nilai terlalu besar (maksimal 500).';
      return x;
    });
    const h = m.hitung(nilai);
    boxHasil.innerHTML = `<div>Rumus: ${h.rumus}</div>` +
      (h.teks ? `<div class="angka">${h.teks}</div>` : `<div class="angka">= ${fmt(h.hasil)}</div>`);
  } catch (e) {
    boxHasil.classList.add('error');
    boxHasil.textContent = typeof e === 'string' ? e : 'Terjadi kesalahan pada input.';
  }
}
document.getElementById('hitung').addEventListener('click', hitung);
boxInput.addEventListener('keydown', e => { if (e.key === 'Enter') hitung(); });

// ===== Contoh soal =====
const SOAL = [
  {
    q: 'Sebuah restoran menyediakan 5 makanan (nasi goreng, roti, soto ayam, sate, sop) dan 3 minuman (susu, kopi, teh). Jika setiap orang memesan satu makanan dan satu minuman, berapa kemungkinan pasangan pesanan?',
    a: 'Kaidah perkalian: C(5,1) × C(3,1) = 5 × 3 = <b>15 pasangan</b>.'
  },
  {
    q: 'Ketua himpunan dapat dijabat mahasiswa angkatan 1997 atau 1998. Terdapat 45 mahasiswa angkatan 1997 dan 52 mahasiswa angkatan 1998. Berapa cara memilih ketua himpunan?',
    a: 'Kaidah penjumlahan (ketua berasal dari salah satu angkatan): 45 + 52 = <b>97 cara</b>.'
  },
  {
    q: 'Kursi di aula diberi nomor berupa sebuah huruf diikuti bilangan bulat positif tidak lebih dari 50 (misal A12, A36). Berapa jumlah maksimum kursi yang dapat dinomori?',
    a: 'Kaidah perkalian: 26 huruf × 50 angka = <b>1.300 kursi</b>.'
  },
  {
    q: 'Dari 10 orang akan dipilih 3 orang sebagai panitia (tanpa jabatan khusus). Berapa cara? Berapa cara jika 3 orang itu menjabat ketua, sekretaris, dan bendahara?',
    a: 'Tanpa jabatan, urutan tidak penting: C(10,3) = 10!/(7! 3!) = <b>120 cara</b>.<br>Dengan jabatan, urutan penting: P(10,3) = 10!/7! = <b>720 cara</b>.'
  },
  {
    q: 'Berapa banyak susunan huruf berbeda yang dapat dibentuk dari kata "MATEMATIKA"?',
    a: 'Total 10 huruf dengan M = 2, A = 3, T = 2.<br>10! / (2! 3! 2!) = 3.628.800 / 24 = <b>151.200 susunan</b>.'
  },
  {
    q: 'Lima orang duduk mengelilingi meja bundar. Berapa banyak susunan duduk yang berbeda?',
    a: 'Permutasi siklis: (5−1)! = 4! = <b>24 susunan</b>.'
  },
  {
    q: 'Seorang membeli 6 donat dari 4 jenis donat yang tersedia (boleh sejenis). Berapa banyak komposisi pilihan?',
    a: 'Kombinasi dengan pengulangan: C(4+6−1, 6) = C(9,6) = <b>84 cara</b>.'
  },
  {
    q: 'Jabarkan (a + b)⁵ menggunakan Binomium Newton atau Segitiga Pascal.',
    a: 'Baris Pascal ke-5: 1, 5, 10, 10, 5, 1.<br>(a+b)⁵ = <b>a⁵ + 5a⁴b + 10a³b² + 10a²b³ + 5ab⁴ + b⁵</b>.'
  }
];
document.getElementById('daftar-soal').innerHTML = SOAL.map((s, i) => `
  <div class="card">
    <h3>Soal ${i + 1}</h3>
    <p>${s.q}</p>
    <button class="toggle" data-i="${i}">Lihat jawaban</button>
    <div class="jawaban" id="jawab-${i}">${s.a}</div>
  </div>`).join('');
document.getElementById('daftar-soal').addEventListener('click', e => {
  const b = e.target.closest('.toggle'); if (!b) return;
  const j = document.getElementById('jawab-' + b.dataset.i);
  j.classList.toggle('show');
  b.textContent = j.classList.contains('show') ? 'Sembunyikan jawaban' : 'Lihat jawaban';
});