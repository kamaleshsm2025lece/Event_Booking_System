export default function BrandSplash() {
  return (
    <main className="brand-splash" aria-label="Loading EventHub">
      <div className="splash-orbit splash-orbit-one" />
      <div className="splash-orbit splash-orbit-two" />
      <img src="/eventhub-logo.svg" alt="EventHub" />
      <p>Gather. Celebrate. Remember.</p>
      <span className="splash-loader" />
    </main>
  );
}
