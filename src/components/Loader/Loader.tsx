import "./Loader.css";

// Full-screen spinning circle, used by every loading.tsx
export default function Loader() {
  return (
    <div className="bp-loader" role="status" aria-live="polite">
      <span className="bp-loader-ring" />
      <span className="bp-loader-text">Loading...</span>
    </div>
  );
}