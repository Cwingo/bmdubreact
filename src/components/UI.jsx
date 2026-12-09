import { Link } from "react-router-dom";

export function Mark() {
  return (
    <span className="wordmark">
      <span className="slashes" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>
        bmDub<small>NETWORK</small>
      </span>
    </span>
  );
}
export function Icon({ name, size = 20 }) {
  const paths = {
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    book: (
      <>
        <path d="M3 5c3-1.5 6-.7 9 1.5 3-2.2 6-3 9-1.5v13c-3-1.2-6-.6-9 1.5-3-2.1-6-2.7-9-1.5z" />
        <path d="M12 7v12" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="10" cy="10" r="6" />
        <path d="m15 15 5 5" />
      </>
    ),
    gauge: (
      <>
        <path d="M3 18a9 9 0 1 1 18 0M12 15l4-5" />
        <circle cx="12" cy="15" r="1" />
      </>
    ),
    chart: (
      <>
        <path d="M2 18h20M3 14l5-4 4 2 8-7" />
      </>
    ),
    stack: (
      <>
        <path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8" cy="9" r="1.5" />
        <path d="m3 16 5-4 3 2 4-5 6 6" />
      </>
    ),
    left: <path d="m14 5-7 7 7 7" />,
    right: <path d="m10 5 7 7-7 7" />,
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
export function PageHeading({ kicker, title, children }) {
  return (
    <header className="page-heading">
      <p className="eyebrow">
        <b />
        {kicker}
      </p>
      <h1>{title}</h1>
      <p className="lede">{children}</p>
    </header>
  );
}
export function ResourceNote({ resource, archive = "the original archive" }) {
  if (resource.status === "ready") return null;
  return (
    <div className="resource-note" role="status">
      <span>
        {resource.status === "error"
          ? "Live registry unavailable."
          : "Connecting to the live registry."}{" "}
        Showing {archive}.
      </span>
      {resource.status === "error" && (
        <button className="text-button" onClick={resource.retry}>
          Retry connection
        </button>
      )}
    </div>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <div className="wrapper foot-row">
        <div>
          <Link to="/" aria-label="BMDub Network home">
            <Mark />
          </Link>
          <p>An independent BMW enthusiast project.</p>
        </div>
        <div className="foot-links">
          <Link to="/about">About BMDub</Link>
          <a href="https://github.com/Cwingo/bmdubreact">GitHub</a>
        </div>
      </div>
    </footer>
  );
}
