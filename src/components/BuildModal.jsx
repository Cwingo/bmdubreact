import { useEffect, useRef, useState } from "react";
import { BuildPhoto } from "./BuildCard";
import { Icon } from "./UI";
export default function BuildModal({ build: b, onClose }) {
  const dialog = useRef(null);
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  const imgs = b.images?.length ? b.images : [{ src: b.image }];
  return (
    <dialog
      className="sheet"
      aria-labelledby="sheet-title"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="sheet-inner">
        <div className="sheet-photo">
          <BuildPhoto
            src={imgs[frame].src}
            alt={b.title + " photograph " + (frame + 1)}
            loading="eager"
          />
          <button
            autoFocus
            className="round close-sheet"
            onClick={onClose}
            aria-label="Close build sheet"
          >
            <Icon name="close" />
          </button>
          {imgs.length > 1 && (
            <div className="photo-controls">
              <button
                className="round"
                aria-label="Previous photograph"
                onClick={() =>
                  setFrame((frame + imgs.length - 1) % imgs.length)
                }
              >
                <Icon name="left" size={16} />
              </button>
              <span aria-live="polite">
                {frame + 1} / {imgs.length}
              </span>
              <button
                className="round"
                aria-label="Next photograph"
                onClick={() => setFrame((frame + 1) % imgs.length)}
              >
                <Icon name="right" size={16} />
              </button>
            </div>
          )}
        </div>
        <div className="sheet-copy">
          <p className="eyebrow">
            <b />
            {b.source === "editorial"
              ? "Featured build sheet"
              : "Registry build sheet"}
          </p>
          <h2 id="sheet-title">
            {b.chassis && b.chassis + " "}
            {b.title}
          </h2>
          {b.user && <p className="muted">{b.user}</p>}
          <dl className="spec-grid">
            <div>
              <dt>Wheel horsepower</dt>
              <dd>{b.whp > 0 ? b.whp + " whp" : "Unlisted"}</dd>
            </div>
            <div>
              <dt>{b.drive ? "Drivetrain" : "60–130 mph"}</dt>
              <dd>
                {b.drive || (b.sixty130 > 0 ? b.sixty130 + " s" : "Unlisted")}
              </dd>
            </div>
          </dl>
          <h3>Build notes</h3>
          <p>{b.meta || "No modifications listed."}</p>
          <div className="tag-list">
            {(b.tags || []).map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
