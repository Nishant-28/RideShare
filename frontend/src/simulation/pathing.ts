import { cityGraph } from "../data/cityGraph";
import type { NodeId } from "../lib/types";

export function findShortestNodePath(
  start: NodeId,
  end: NodeId,
): NodeId[] {
  if (start === end) {
    return [start];
  }

  const distances = new Map<NodeId, number>();
  const previous = new Map<NodeId, NodeId | null>();
  const unvisited = new Set<NodeId>(cityGraph.nodeList.map((node) => node.id));

  for (const node of unvisited) {
    distances.set(node, node === start ? 0 : Number.POSITIVE_INFINITY);
    previous.set(node, null);
  }

  while (unvisited.size > 0) {
    let current: NodeId | null = null;
    let smallestDistance = Number.POSITIVE_INFINITY;

    for (const node of unvisited) {
      const distance = distances.get(node) ?? Number.POSITIVE_INFINITY;
      if (distance < smallestDistance) {
        smallestDistance = distance;
        current = node;
      }
    }

    if (current === null || current === end) {
      break;
    }

    unvisited.delete(current);

    for (const next of cityGraph.adjacency[current]) {
      if (!unvisited.has(next)) {
        continue;
      }

      const edge = cityGraph.edgeMap[`${current}:${next}`];
      const candidateDistance =
        (distances.get(current) ?? Number.POSITIVE_INFINITY) + edge.distanceKm;

      if (candidateDistance < (distances.get(next) ?? Number.POSITIVE_INFINITY)) {
        distances.set(next, candidateDistance);
        previous.set(next, current);
      }
    }
  }

  const path: NodeId[] = [];
  let cursor: NodeId | null = end;

  while (cursor) {
    path.unshift(cursor);
    cursor = previous.get(cursor) ?? null;
  }

  return path[0] === start ? path : [start, end];
}
