export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4" role="status">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-bone/20 border-t-accent" />
      <p className="text-sm uppercase tracking-[0.2em] text-bone/60">{label}</p>
    </div>
  );
}
