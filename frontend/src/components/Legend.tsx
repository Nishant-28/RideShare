export function Legend() {
  return (
    <div className="legend">
      <div className="legend-item">
        <span className="legend-swatch legend-swatch--driver" />
        <span>Roaming driver</span>
      </div>
      <div className="legend-item">
        <span className="legend-swatch legend-swatch--route" />
        <span>Active pickup or trip path</span>
      </div>
      <div className="legend-item">
        <span className="legend-swatch legend-swatch--pickup" />
        <span>Pickup marker</span>
      </div>
      <div className="legend-item">
        <span className="legend-swatch legend-swatch--drop" />
        <span>Drop marker</span>
      </div>
    </div>
  );
}
