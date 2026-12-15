import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page-content">
      <div className="empty">
        <h1>Pagina non trovata</h1>
        <p>Questa sezione non fa parte del workspace MVP.</p>
        <Link href="/dashboard" className="button primary">
          Torna alla Dashboard
        </Link>
      </div>
    </div>
  );
}
