import type { GraphNode } from '../types/game';

interface ActivePathProps {
  pathNodeIds: string[];
  nodeMap: Map<string, GraphNode>;
}

export function ActivePath({ pathNodeIds, nodeMap }: ActivePathProps) {
  if (pathNodeIds.length < 2) return null;

  const points: string[] = [];
  for (const id of pathNodeIds) {
    const node = nodeMap.get(id);
    if (node) {
      points.push(`${node.x},${node.y}`);
    }
  }

  return (
    <polyline
      className="active-path"
      points={points.join(' ')}
    />
  );
}
