import type { GraphNode } from '../types/game';

interface GraphNodeProps {
  node: GraphNode;
  isActive: boolean;
  isVisited: boolean;
  onPointerDown: (nodeId: string) => void;
}

export function GraphNodeComponent({ node, isActive, isVisited, onPointerDown }: GraphNodeProps) {
  return (
    <g
      className={`graph-node ${isActive ? 'active' : ''} ${isVisited ? 'visited' : ''}`}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onPointerDown(node.id);
      }}
      style={{ touchAction: 'none' }}
    >
      <circle
        className="graph-node-circle"
        cx={node.x}
        cy={node.y}
        r={isActive ? 14 : 10}
      />
    </g>
  );
}
