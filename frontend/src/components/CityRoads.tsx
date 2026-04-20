import { Polyline, CircleMarker, Tooltip } from "react-leaflet";
import { cityGraph } from "../data/cityGraph";

export function CityRoads() {
  return (
    <>
      {cityGraph.edges.map((edge) => {
        const from = cityGraph.nodes[edge.from];
        const to = cityGraph.nodes[edge.to];
        return (
          <Polyline
            key={edge.id}
            positions={[
              [from.latitude, from.longitude],
              [to.latitude, to.longitude],
            ]}
            pathOptions={{
              color: "rgba(110, 106, 99, 0.4)",
              weight: 3,
              lineCap: "round",
            }}
          />
        );
      })}
      {cityGraph.nodeList.map((node) => (
        <CircleMarker
          key={node.id}
          center={[node.latitude, node.longitude]}
          radius={5}
          pathOptions={{
            fillColor: "var(--text)",
            fillOpacity: 1,
            stroke: false,
          }}
        >
          <Tooltip direction="top" offset={[0, -5]} opacity={1} permanent>
            <span className="zone-label" style={{ fontSize: "10px", color: "var(--muted)" }}>
              {node.label}
            </span>
          </Tooltip>
        </CircleMarker>
      ))}
    </>
  );
}
