import React, { useRef, useState } from 'react';

interface BilliardCanvasProps {
  angle: number; // Aim angle in degrees (-90 to 90)
  onAngleChange: (angle: number) => void;
}

export const BilliardCanvas: React.FC<BilliardCanvasProps> = ({ angle, onAngleChange }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  
  // State for interaction
  const [dragTarget, setDragTarget] = useState<'ghost' | 'cue' | null>(null);
  const [cbPos, setCbPos] = useState({ x: 400, y: 650 }); // Initial Cue Ball Position

  // --- Constants & Configuration ---
  const BALL_RADIUS = 25;
  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 800;
  const CENTER_X = CANVAS_WIDTH / 2;
  
  // 1. Object Ball (OB) - Fixed Target at Center
  const OB_POS = { x: CENTER_X, y: 300 };

  // --- Geometry Calculations ---

  // 2. Ghost Ball (Impact Position)
  // Determine position based on Angle around OB.
  // Formula: MathAngle = 90 - AimAngle.
  const angleRad = ((90 - angle) * Math.PI) / 180;
  
  const ghostPos = {
    x: OB_POS.x + (2 * BALL_RADIUS) * Math.cos(angleRad),
    y: OB_POS.y + (2 * BALL_RADIUS) * Math.sin(angleRad),
  };

  // 3. Result Line (Object Ball Direction)
  // OB travels along the line connecting GhostCenter -> OBCenter.
  const resultDirX = OB_POS.x - ghostPos.x;
  const resultDirY = OB_POS.y - ghostPos.y;
  const resultLen = Math.sqrt(resultDirX*resultDirX + resultDirY*resultDirY);
  
  const resultNormX = resultLen > 0 ? resultDirX / resultLen : 0;
  const resultNormY = resultLen > 0 ? resultDirY / resultLen : 0;
  
  const resultEndPos = {
    x: OB_POS.x + resultNormX * 400,
    y: OB_POS.y + resultNormY * 400,
  };

  // 4. Tangent Line (Cue Ball Direction after Impact - Stun Shot)
  // Physics: The tangent line is perpendicular to the OB path (Result Line).
  // Perpendicular vector to (dx, dy) is (-dy, dx).
  const tanX = -resultNormY;
  const tanY = resultNormX;

  // 5. Aim Vector: From Cue Ball (Dynamic) to Ghost Ball
  const aimDirX = ghostPos.x - cbPos.x;
  const aimDirY = ghostPos.y - cbPos.y;
  const aimLen = Math.sqrt(aimDirX*aimDirX + aimDirY*aimDirY);
  // Normalized aim vector
  // const aimNormX = aimLen > 0 ? aimDirX / aimLen : 0;
  // const aimNormY = aimLen > 0 ? aimDirY / aimLen : 0;

  // Tangent Line Calculation (Extension Line)
  // We want to draw a line through the Ghost Ball perpendicular to the OB Result Line.
  const tangentLineLen = 300;
  // Calculate start and end points for the tangent line (extending both ways for visualization)
  const tangentStart = {
    x: ghostPos.x - tanX * tangentLineLen,
    y: ghostPos.y - tanY * tangentLineLen
  };
  const tangentEnd = {
    x: ghostPos.x + tanX * tangentLineLen,
    y: ghostPos.y + tanY * tangentLineLen
  };

  // Determine actual Cue Ball path direction (for the arrowhead)
  // Dot product to find which side of the tangent line aligns with forward momentum
  const dot = aimDirX * tanX + aimDirY * tanY;
  const actualTangentEndX = ghostPos.x + (dot >= 0 ? tanX : -tanX) * tangentLineLen;
  const actualTangentEndY = ghostPos.y + (dot >= 0 ? tanY : -tanY) * tangentLineLen;

  // --- Angle Visualization (Arc) & Effective Cut Angle ---
  
  // Vector 1: Aim Line (incoming from CB). Angle of this vector.
  const aimAngleMath = Math.atan2(aimDirY, aimDirX);
  // Vector 2: Line of Centers (Ghost -> OB). Angle of this vector.
  const impactAngleMath = Math.atan2(resultDirY, resultDirX);

  // Calculate effective cut angle (absolute difference)
  let angleDiff = aimAngleMath - impactAngleMath;
  // Normalize to -PI to +PI
  while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
  while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
  const effectiveCutAngleDeg = Math.abs(angleDiff * 180 / Math.PI);

  // Calculate arc path
  const ARC_RADIUS = 60;
  const arcStartX = ghostPos.x + ARC_RADIUS * Math.cos(aimAngleMath);
  const arcStartY = ghostPos.y + ARC_RADIUS * Math.sin(aimAngleMath);
  const arcEndX = ghostPos.x + ARC_RADIUS * Math.cos(impactAngleMath);
  const arcEndY = ghostPos.y + ARC_RADIUS * Math.sin(impactAngleMath);
  
  // Determine sweep flag based on cross product (z-component)
  // Cross product of Aim x Impact: (Aim.x * Impact.y - Aim.y * Impact.x)
  // We reconstruct vectors from angles:
  const v1x = Math.cos(aimAngleMath), v1y = Math.sin(aimAngleMath);
  const v2x = Math.cos(impactAngleMath), v2y = Math.sin(impactAngleMath);
  const crossZ = v1x * v2y - v1y * v2x;
  
  const isLargeArc = effectiveCutAngleDeg > 180 ? 1 : 0;
  const sweepFlag = crossZ >= 0 ? 1 : 0; 

  const arcPath = `M ${ghostPos.x} ${ghostPos.y} L ${arcStartX} ${arcStartY} A ${ARC_RADIUS} ${ARC_RADIUS} 0 ${isLargeArc} ${sweepFlag} ${arcEndX} ${arcEndY} Z`;
  
  // Text position for angle
  // Place text on the bisector of the angle
  const bisectorAngle = aimAngleMath - (angleDiff / 2); // Roughly correct direction
  const textPosX = ghostPos.x + (ARC_RADIUS + 25) * Math.cos(bisectorAngle);
  const textPosY = ghostPos.y + (ARC_RADIUS + 25) * Math.sin(bisectorAngle);


  // --- Front View Calculations (Sight View) ---
  const sightViewX = 600;
  const sightViewY = 300; 
  const FRONT_SCALE = 1.5;
  const FRONT_RADIUS = BALL_RADIUS * FRONT_SCALE;
  
  // Use the effective calculated cut angle for the front view overlap
  const effectiveCutAngleRad = effectiveCutAngleDeg * Math.PI / 180;
  // If angle is 0, offset is 0. If angle is 90, offset is 2*Radius (touching edge).
  // Direction of offset (left/right) depends on the cross product sign
  const offsetDir = crossZ >= 0 ? 1 : -1;
  const sightOffset = offsetDir * Math.sin(effectiveCutAngleRad) * (2 * FRONT_RADIUS);


  // --- Interaction Handlers ---
  const handlePointerDown = (e: React.PointerEvent, target: 'ghost' | 'cue') => {
    e.preventDefault();
    (e.target as Element).setPointerCapture(e.pointerId);
    setDragTarget(target);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragTarget || !svgRef.current) return;
    
    const point = svgRef.current.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;
    const svgPoint = point.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
    
    if (dragTarget === 'ghost') {
      const dx = svgPoint.x - OB_POS.x;
      const dy = svgPoint.y - OB_POS.y;
      const rawAngleRad = Math.atan2(dy, dx);
      let rawAngleDeg = rawAngleRad * (180 / Math.PI);
      let newAngle = 90 - rawAngleDeg;
      
      if (newAngle > 180) newAngle -= 360;
      if (newAngle < -180) newAngle += 360;
      if (newAngle > 90) newAngle = 90;
      if (newAngle < -90) newAngle = -90;
      
      onAngleChange(Math.round(newAngle));
    } else if (dragTarget === 'cue') {
      // Constraint: Cue Ball must stay below Object Ball (plus buffer)
      const minY = OB_POS.y + BALL_RADIUS * 2.2;
      const constrainedY = Math.max(svgPoint.y, minY);
      setCbPos({ x: svgPoint.x, y: constrainedY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setDragTarget(null);
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  return (
    <svg 
      ref={svgRef}
      width="100%" 
      height="100%" 
      viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
      className="w-full h-full max-w-[800px] max-h-[800px] select-none touch-none cursor-default bg-slate-50"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#000" />
        </marker>
        <marker id="arrowhead-blue" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#2563eb" />
        </marker>
        <radialGradient id="ballGradient" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#000" stopOpacity="0.1"/>
        </radialGradient>
      </defs>

      {/* --- TOP VIEW --- */}
      
      {/* 1. Result Line (Blue) - Where Object Ball goes */}
      <line 
        x1={OB_POS.x} 
        y1={OB_POS.y} 
        x2={resultEndPos.x} 
        y2={resultEndPos.y} 
        stroke="#2563eb" 
        strokeWidth="3" 
        markerEnd="url(#arrowhead-blue)" 
      />
      <text x={resultEndPos.x} y={resultEndPos.y - 15} textAnchor="middle" className="text-sm font-bold fill-blue-600">目标方向</text>

      {/* 2. Tangent Line (Extension Line) */}
      <line 
        x1={tangentStart.x} 
        y1={tangentStart.y} 
        x2={tangentEnd.x} 
        y2={tangentEnd.y} 
        stroke="#16a34a" 
        strokeWidth="1.5" 
        strokeDasharray="5 5"
        opacity="0.6"
      />
      
      {/* 3. Actual Cue Ball Path (Stun) - Black Solid Part of Tangent */}
      {effectiveCutAngleDeg > 2 && (
        <g>
            <line 
                x1={ghostPos.x} 
                y1={ghostPos.y} 
                x2={actualTangentEndX} 
                y2={actualTangentEndY} 
                stroke="black" 
                strokeWidth="2.5" 
                markerEnd="url(#arrowhead)"
            />
            <text 
                x={actualTangentEndX} 
                y={actualTangentEndY - 15} 
                textAnchor="middle" 
                className="text-xs font-bold fill-black"
            >
                母球方向
            </text>
        </g>
      )}

      {/* 4. Angle Arc & Text */}
      {effectiveCutAngleDeg > 5 && (
        <g>
          <path d={arcPath} fill="rgba(0,0,0,0.05)" stroke="black" strokeDasharray="3 3" />
          <text x={textPosX} y={textPosY} textAnchor="middle" dominantBaseline="middle" className="text-xs font-bold fill-gray-700">
            {Math.round(effectiveCutAngleDeg)}°
          </text>
        </g>
      )}

      {/* 5. Object Ball (Green) - Fixed */}
      <circle cx={OB_POS.x} cy={OB_POS.y} r={BALL_RADIUS} fill="white" stroke="#16a34a" strokeWidth="2" />
      <circle cx={OB_POS.x} cy={OB_POS.y} r={BALL_RADIUS} fill="url(#ballGradient)" />
      {/* Blue Dot at Center of OB (Point C) */}
      <circle cx={OB_POS.x} cy={OB_POS.y} r={4} fill="#2563eb" />
      <text x={OB_POS.x + 8} y={OB_POS.y - 8} className="text-[10px] font-bold fill-blue-600">C</text>
      <text x={OB_POS.x + BALL_RADIUS + 10} y={OB_POS.y} className="text-sm font-bold fill-green-700" dominantBaseline="middle">目标球</text>

      {/* 6. Aim Line (Dashed) - From Dynamic CB to Ghost Ball */}
      <line 
        x1={cbPos.x} 
        y1={cbPos.y} 
        x2={ghostPos.x + (ghostPos.x - cbPos.x) * 0.2} 
        y2={ghostPos.y + (ghostPos.y - cbPos.y) * 0.2} 
        stroke="black" 
        strokeWidth="1" 
        strokeDasharray="4 4" 
        opacity="0.5" 
      />

      {/* 7. Ghost Ball (Draggable) */}
      <g 
        className="cursor-move hover:opacity-90 transition-opacity"
        onPointerDown={(e) => handlePointerDown(e, 'ghost')}
      >
        <circle cx={ghostPos.x} cy={ghostPos.y} r={BALL_RADIUS} fill="transparent" stroke="black" strokeWidth="2" strokeDasharray="4 4" opacity="0.9" />
        <text x={ghostPos.x} y={ghostPos.y - BALL_RADIUS - 10} className="text-[10px]" dominantBaseline="middle" textAnchor="middle">假想球</text>
        
        {/* Red Dot at Center of Ghost Ball (Point A) */}
        <circle cx={ghostPos.x} cy={ghostPos.y} r={4} fill="#dc2626" />
        <text x={ghostPos.x + 8} y={ghostPos.y - 8} className="text-[10px] font-bold fill-red-600">A</text>

        {/* Interaction Halo */}
        <circle cx={ghostPos.x} cy={ghostPos.y} r={BALL_RADIUS + 10} fill="transparent" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 2" opacity={dragTarget === 'ghost' ? 1 : 0} className="animate-pulse" />
      </g>

      {/* 8. Cue Ball (White) - Draggable */}
      <g 
        className="cursor-move hover:opacity-90 transition-opacity"
        onPointerDown={(e) => handlePointerDown(e, 'cue')}
      >
        <circle cx={cbPos.x} cy={cbPos.y} r={BALL_RADIUS} fill="white" stroke="black" strokeWidth="2" />
        <circle cx={cbPos.x} cy={cbPos.y} r={BALL_RADIUS} fill="url(#ballGradient)" />
        <text x={cbPos.x} y={cbPos.y + 40} className="text-sm font-bold" textAnchor="middle">母球</text>
        
        {/* Interaction Halo for Cue Ball */}
        <circle cx={cbPos.x} cy={cbPos.y} r={BALL_RADIUS + 8} fill="transparent" stroke="#000" strokeWidth="1" strokeDasharray="2 2" opacity={dragTarget === 'cue' ? 0.5 : 0} />
      </g>


      {/* --- FRONT VIEW (Sight View) --- */}
      <g transform="translate(150, 50)"> 
        <text x={sightViewX} y={sightViewY + 90} textAnchor="middle" className="text-lg font-bold">正视图</text>
        
        {/* Object Ball (Green Dashed) - Fixed Center */}
        <circle cx={sightViewX} cy={sightViewY} r={FRONT_RADIUS} fill="none" stroke="#16a34a" strokeWidth="2" strokeDasharray="3 2" />
        <circle cx={sightViewX} cy={sightViewY} r={4} fill="#2563eb" />
        <text x={sightViewX + 8} y={sightViewY - 8} className="text-xs font-bold fill-blue-600">C</text>
        
        {/* Ghost Ball Overlay Representation (Moving based on offset) */}
        <circle cx={sightViewX + sightOffset} cy={sightViewY} r={FRONT_RADIUS} fill="none" stroke="black" strokeWidth="2" opacity="0.8" />
        
        {/* Aim Point (Center of Ghost Ball) */}
        <circle cx={sightViewX + sightOffset} cy={sightViewY} r={4} fill="#dc2626" />
        <text x={sightViewX + sightOffset + 8} y={sightViewY - 8} className="text-xs font-bold fill-red-600">A</text>
        
        <text x={sightViewX + sightOffset} y={sightViewY - FRONT_RADIUS - 10} textAnchor="middle" className="text-xs font-bold fill-red-600">瞄准点</text>
        <line x1={sightViewX + sightOffset} y1={sightViewY - FRONT_RADIUS - 5} x2={sightViewX + sightOffset} y2={sightViewY} stroke="red" strokeWidth="1" strokeDasharray="2 2" />

      </g>

      <text x={CENTER_X} y={CANVAS_HEIGHT - 30} textAnchor="middle" className="text-xl font-bold fill-slate-800">俯视图</text>
    </svg>
  );
};