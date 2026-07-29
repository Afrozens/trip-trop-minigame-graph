import type { GraphEdge, GraphNode } from '../types/game';

interface GraphEdgeProps {
  edge: GraphEdge;
  nodeMap: Map<string, GraphNode>;
  isUsed: boolean;
}

export function GraphEdgeComponent({ edge, nodeMap, isUsed }: GraphEdgeProps) {
  const from = nodeMap.get(edge.from);
  const to = nodeMap.get(edge.to);
  if (!from || !to) return null;

  return (
    <line
      className={`graph-edge ${isUsed ? 'used' : ''}`}
      x1={from.x}
      y1={from.y}
      x2={to.x}
      y2={to.y}
    />
  );
}
