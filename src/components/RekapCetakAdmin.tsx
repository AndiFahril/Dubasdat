import { createPortal } from 'react-dom'
import fullLogo from '../assets/branding/full-logo.webp'
import type { RekapSiswaRow } from '../lib/adminApi'
import './rekap-cetak-admin.css'

type Props = {
  rows: RekapSiswaRow[]
  pencetak: string
  keteranganCakupan: string
  waktu: Date
}

function formatTanggal(iso: string | null) {
  if (!iso) return '-'
  try {
    return new Date(iso).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

function formatSkor(v: number | null) {
  return v == null ? 'Belum' : String(v)
}

export default function RekapCetakAdmin({ rows, pencetak, keteranganCakupan, waktu }: Props) {
  const waktuCetak = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Makassar',
  }).format(waktu)

  const semuaNilai = rows.flatMap((r) =>
    [r.skorMod01, r.skorMod02, r.skorMod03, r.skorMod04, r.skorMod05].filter((v): v is number => v != null),
  )
  const rataKeseluruhan = semuaNilai.length
    ? (semuaNilai.reduce((a, b) => a + b, 0) / semuaNilai.length).toFixed(2)
    : '-'
  const tertinggi = semuaNilai.length ? Math.max(...semuaNilai) : '-'
  const terendah = semuaNilai.length ? Math.min(...semuaNilai) : '-'

  return createPortal(
    <article className="admin-print-document" aria-label="Laporan Resmi Rekap Nilai Siswa">
      <header className="ap-header">
        <div className="ap-logo">
          <img src={fullLogo} alt="Logo duBasDat" />
        </div>
        <div className="ap-header-text">
          <p className="ap-eyebrow">MEDIA PEMBELAJARAN INTERAKTIF BASIS DATA • SMK FASE F (RPL)</p>
          <h1>LAPORAN REKAPITULASI NILAI SISWA</h1>
          <p className="ap-subtitle">Rekapitulasi Skor Evaluasi Modul 1 s.d. Modul 5 (Skala 0–100 · KKM 75)</p>
        </div>
      </header>

      <dl className="ap-meta">
        <div>
          <dt>Cakupan Data</dt>
          <dd>{keteranganCakupan}</dd>
        </div>
        <div>
          <dt>Jumlah Siswa Tercantum</dt>
          <dd>{rows.length} Siswa</dd>
        </div>
        <div>
          <dt>Dicetak Oleh</dt>
          <dd>{pencetak}</dd>
        </div>
        <div>
          <dt>Tanggal & Waktu Cetak</dt>
          <dd>{waktuCetak} WITA</dd>
        </div>
      </dl>

      <section className="ap-summary">
        <div>
          <span>Total Siswa</span>
          <strong>{rows.length}</strong>
        </div>
        <div>
          <span>Rata-rata Nilai Modul</span>
          <strong>{rataKeseluruhan}</strong>
        </div>
        <div>
          <span>Nilai Tertinggi</span>
          <strong>{tertinggi}</strong>
        </div>
        <div>
          <span>Nilai Terendah</span>
          <strong>{terendah}</strong>
        </div>
      </section>

      <table className="ap-table">
        <thead>
          <tr>
            <th style={{ width: '4%' }}>No</th>
            <th className="ap-left" style={{ width: '24%' }}>
              Nama & Identitas
            </th>
            <th style={{ width: '11%' }}>Kelas</th>
            <th style={{ width: '7%' }}>Mod 1</th>
            <th style={{ width: '7%' }}>Mod 2</th>
            <th style={{ width: '7%' }}>Mod 3</th>
            <th style={{ width: '7%' }}>Mod 4</th>
            <th style={{ width: '7%' }}>Mod 5</th>
            <th style={{ width: '8%' }}>Rata-rata</th>
            <th style={{ width: '8%' }}>Selesai</th>
            <th style={{ width: '10%' }}>Terakhir</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={r.userId}>
              <td className="ap-center">{idx + 1}</td>
              <td>
                <span className="ap-bold">{r.nama}</span>
                <span className="ap-sub">
                  NIS {r.nis}
                  {r.email ? ` • ${r.email}` : ''}
                </span>
              </td>
              <td className="ap-center">{r.kelas}</td>
              <td className="ap-center">{formatSkor(r.skorMod01)}</td>
              <td className="ap-center">{formatSkor(r.skorMod02)}</td>
              <td className="ap-center">{formatSkor(r.skorMod03)}</td>
              <td className="ap-center">{formatSkor(r.skorMod04)}</td>
              <td className="ap-center">{formatSkor(r.skorMod05)}</td>
              <td className="ap-center ap-bold">{r.rataRata != null ? r.rataRata : '-'}</td>
              <td className="ap-center">{r.jumlahModulDikerjakan}/5</td>
              <td className="ap-center">{formatTanggal(r.terakhirDikerjakan)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="ap-note">
        Keterangan: Nilai yang tercantum merupakan nilai terbaik dari setiap modul yang telah dikerjakan. Status &ldquo;Belum&rdquo; menandakan siswa belum mengumpulkan kuis pada modul tersebut.
      </p>

      <div className="ap-closing">
        <div>
          <p>Mengetahui,</p>
          <p>Kepala Program Keahlian / Admin</p>
          <div className="ap-sign-space" />
          <p>_____________________________</p>
        </div>
        <div>
          <p>Guru Pengampu Mata Pelajaran</p>
          <p>Basis Data Kelas XI</p>
          <div className="ap-sign-space" />
          <p>_____________________________</p>
        </div>
      </div>

      <footer className="ap-footer">
        <span>duBasDat — Sistem Pembelajaran Interaktif Basis Data</span>
        <span>Dokumen resmi hasil evaluasi pembelajaran</span>
      </footer>
    </article>,
    document.body,
  )
}
