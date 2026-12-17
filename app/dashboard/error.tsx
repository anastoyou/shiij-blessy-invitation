"use client";

export default function DashboardError() {
  return (
    <main className="dash">
      <h1>Replies couldn&apos;t be loaded</h1>
      <p className="dash-empty">The database didn&apos;t respond. Nothing has been lost.</p>
      <button className="btn btn-solid" onClick={() => location.reload()}>Try again</button>
    </main>
  );
}
