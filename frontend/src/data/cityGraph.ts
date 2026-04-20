import { haversineKm } from "../lib/math";
import type { CityEdge, CityGraph, CityNode, NodeId } from "../lib/types";

const nodeList: CityNode[] = [
  {
    id: "Whitefield",
    label: "Whitefield",
    latitude: 12.9698,
    longitude: 77.7499,
    x: 83,
    y: 45,
  },
  {
    id: "Indiranagar",
    label: "Indiranagar",
    latitude: 12.9784,
    longitude: 77.6408,
    x: 64,
    y: 41,
  },
  {
    id: "MG Road",
    label: "MG Road",
    latitude: 12.9756,
    longitude: 77.6066,
    x: 49,
    y: 44,
  },
  {
    id: "Koramangala",
    label: "Koramangala",
    latitude: 12.9352,
    longitude: 77.6245,
    x: 47,
    y: 60,
  },
  {
    id: "Electronic City",
    label: "Electronic City",
    latitude: 12.8456,
    longitude: 77.6603,
    x: 59,
    y: 86,
  },
  {
    id: "Jayanagar",
    label: "Jayanagar",
    latitude: 12.9293,
    longitude: 77.5824,
    x: 31,
    y: 73,
  },
  {
    id: "Hebbal",
    label: "Hebbal",
    latitude: 13.0358,
    longitude: 77.597,
    x: 34,
    y: 22,
  },
  {
    id: "Yelahanka",
    label: "Yelahanka",
    latitude: 13.1007,
    longitude: 77.5963,
    x: 26,
    y: 9,
  },
];

const rawEdges: Array<readonly [NodeId, NodeId]> = [
  ["Whitefield", "Indiranagar"],
  ["Indiranagar", "MG Road"],
  ["MG Road", "Koramangala"],
  ["Koramangala", "Jayanagar"],
  ["Koramangala", "Electronic City"],
  ["MG Road", "Hebbal"],
  ["Hebbal", "Yelahanka"],
  ["Indiranagar", "Koramangala"],
  ["Jayanagar", "Electronic City"],
];

const nodes = Object.fromEntries(
  nodeList.map((node) => [node.id, node]),
) as Record<NodeId, CityNode>;

const edges: CityEdge[] = rawEdges.map(([from, to]) => ({
  id: `${from}:${to}`,
  from,
  to,
  distanceKm: haversineKm(
    nodes[from].latitude,
    nodes[from].longitude,
    nodes[to].latitude,
    nodes[to].longitude,
  ),
}));

const adjacency = nodeList.reduce(
  (accumulator, node) => ({
    ...accumulator,
    [node.id]: [],
  }),
  {} as Record<NodeId, NodeId[]>,
);

const edgeMap: Record<string, CityEdge> = {};

for (const edge of edges) {
  adjacency[edge.from].push(edge.to);
  adjacency[edge.to].push(edge.from);
  edgeMap[`${edge.from}:${edge.to}`] = edge;
  edgeMap[`${edge.to}:${edge.from}`] = {
    ...edge,
    id: `${edge.to}:${edge.from}`,
    from: edge.to,
    to: edge.from,
  };
}

export const cityGraph: CityGraph = {
  nodes,
  nodeList,
  edges,
  adjacency,
  edgeMap,
};

export function getNode(nodeId: NodeId): CityNode {
  return cityGraph.nodes[nodeId];
}

export function getEdge(from: NodeId, to: NodeId): CityEdge {
  return cityGraph.edgeMap[`${from}:${to}`];
}
