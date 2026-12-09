import { BuildPhoto } from "./BuildCard";
export default function PartCard({ part: p }) {
  const price =
    typeof p.price === "number"
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 2,
        }).format(p.price)
      : "Unlisted";
  return (
    <article className="part-card">
      <div className="part-photo">
        <BuildPhoto src={p.image} alt={p.name} />
      </div>
      <div className="card-info">
        <span className="metadata">{p.category}</span>
        <h3>{p.name}</h3>
        <div className="card-bottom">
          <span>{p.brand}</span>
          <strong>{price}</strong>
        </div>
      </div>
    </article>
  );
}
