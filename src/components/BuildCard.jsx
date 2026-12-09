import { useState } from "react";
import { Icon } from "./UI";
export function BuildPhoto({ src, alt, loading = "lazy", className = "" }) {
  const [failed, setFailed] = useState("");
  return src && src !== failed ? (
    <img
      className={className}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      onError={() => setFailed(src)}
    />
  ) : (
    <span
      role="img"
      aria-label="No build photo"
      className={"photo-placeholder " + className}
    >
      <Icon name="image" size={36} />
      <span>No photo</span>
    </span>
  );
}
export default function BuildCard({ build: b, onClick }) {
  const editorial = b.source === "editorial";
  return (
    <article className="build-card">
      <button
        className="card-button"
        onClick={onClick}
        aria-label={
          "Open " +
          (b.chassis ? b.chassis + " " : "") +
          b.title +
          " build sheet"
        }
      >
        <div className="card-photo">
          <BuildPhoto src={b.image} alt={b.title} />
          {b.engine && <span className="photo-tag">{b.engine}</span>}
        </div>
        <div className="card-info">
          <span className="metadata">
            {editorial ? b.tune : b.user || "Community build"}
          </span>
          <h3>
            {b.chassis && <span>{b.chassis} </span>}
            {b.title}
          </h3>
          <div className="card-bottom">
            <span>
              {(editorial ? b.tags : b.chips || b.tags || [])
                .slice(0, 2)
                .join(" / ") || "Build sheet"}
            </span>
            <strong>
              {b.whp > 0 ? (
                <>
                  {b.whp} <small>WHP</small>
                </>
              ) : (
                "View specs"
              )}
            </strong>
          </div>
        </div>
      </button>
    </article>
  );
}
