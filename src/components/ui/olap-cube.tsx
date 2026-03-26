"use client";

import { useState, useRef, useCallback, useEffect } from "react";

type CubeFace = "market_year" | "country_stage" | "market_country";

interface OlapCubeProps {
  activeView: CubeFace;
  onSelectView: (view: CubeFace) => void;
}

const FACES: { key: CubeFace; label: string; shortLabel: string; dims: [string, string]; position: string }[] = [
  { key: "market_year", label: "Market × Year", shortLabel: "M×Y", dims: ["Markets", "Years"], position: "front" },
  { key: "country_stage", label: "Country × Stage", shortLabel: "C×S", dims: ["Countries", "Stages"], position: "right" },
  { key: "market_country", label: "Market × Country", shortLabel: "M×C", dims: ["Markets", "Countries"], position: "top" },
];

export function OlapCube({ activeView, onSelectView }: OlapCubeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const animFrame = useRef<number>(0);

  const [rotation, setRotation] = useState({ x: -25, y: -35 });
  const [isInteracting, setIsInteracting] = useState(false);

  // Snap to face
  const snapToFace = useCallback((face: CubeFace) => {
    switch (face) {
      case "market_year": setRotation({ x: -20, y: -30 }); break;
      case "country_stage": setRotation({ x: -20, y: -120 }); break;
      case "market_country": setRotation({ x: -75, y: -30 }); break;
    }
    onSelectView(face);
  }, [onSelectView]);

  // Determine which face is most visible
  const getVisibleFace = useCallback((rx: number, ry: number): CubeFace => {
    const normY = ((ry % 360) + 360) % 360;
    const normX = ((rx % 360) + 360) % 360;

    if (normX > 45 && normX < 135) return "market_country"; // top
    if (normY > 45 && normY < 135) return "market_year"; // back → treat as front
    if (normY > 135 && normY < 225) return "country_stage"; // left → treat as right
    if (normY > 225 && normY < 315) return "country_stage";
    return "market_year";
  }, []);

  // Mouse drag
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    lastMouse.current = { x: e.clientX, y: e.clientY };
    velocity.current = { x: 0, y: 0 };
    setIsInteracting(true);
    cancelAnimationFrame(animFrame.current);
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMouse.current.x;
    const dy = e.clientY - lastMouse.current.y;
    velocity.current = { x: dy * 0.3, y: -dx * 0.3 };
    setRotation((prev) => ({
      x: prev.x + dy * 0.4,
      y: prev.y - dx * 0.4,
    }));
    lastMouse.current = { x: e.clientX, y: e.clientY };
  }, []);

  const onMouseUp = useCallback(() => {
    isDragging.current = false;
    setIsInteracting(false);
    // Inertia
    const decelerate = () => {
      velocity.current.x *= 0.92;
      velocity.current.y *= 0.92;
      if (Math.abs(velocity.current.x) > 0.1 || Math.abs(velocity.current.y) > 0.1) {
        setRotation((prev) => ({
          x: prev.x + velocity.current.x,
          y: prev.y + velocity.current.y,
        }));
        animFrame.current = requestAnimationFrame(decelerate);
      }
    };
    animFrame.current = requestAnimationFrame(decelerate);
  }, []);

  // Touch support
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    isDragging.current = true;
    lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    setIsInteracting(true);
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const dx = e.touches[0].clientX - lastMouse.current.x;
    const dy = e.touches[0].clientY - lastMouse.current.y;
    setRotation((prev) => ({ x: prev.x + dy * 0.4, y: prev.y - dx * 0.4 }));
    lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, []);

  useEffect(() => {
    return () => cancelAnimationFrame(animFrame.current);
  }, []);

  const s = 75; // half-size of cube face

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Cube viewport */}
      <div
        ref={containerRef}
        className="relative select-none"
        style={{ perspective: "600px", width: 240, height: 240, cursor: isInteracting ? "grabbing" : "grab" }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onMouseUp}
      >
        <div
          className="absolute"
          style={{
            width: s * 2, height: s * 2,
            left: (240 - s * 2) / 2, top: (240 - s * 2) / 2,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transition: isInteracting ? "none" : "transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {/* Front face */}
          <CubeFaceEl
            face="market_year"
            active={activeView}
            label="Market × Year"
            dims={["Markets ↔", "Years ↕"]}
            color="#1D9E75"
            style={{ transform: `translateZ(${s}px)` }}
            onClick={onSelectView}
            size={s * 2}
          />
          {/* Back */}
          <CubeFaceEl
            face="market_year"
            active={activeView}
            label="Market × Year"
            dims={["Markets ↔", "Years ↕"]}
            color="#1D9E75"
            style={{ transform: `rotateY(180deg) translateZ(${s}px)` }}
            onClick={onSelectView}
            size={s * 2}
            isBack
          />
          {/* Right */}
          <CubeFaceEl
            face="country_stage"
            active={activeView}
            label="Country × Stage"
            dims={["Countries ↔", "Stages ↕"]}
            color="#3ace96"
            style={{ transform: `rotateY(90deg) translateZ(${s}px)` }}
            onClick={onSelectView}
            size={s * 2}
          />
          {/* Left */}
          <CubeFaceEl
            face="country_stage"
            active={activeView}
            label="Country × Stage"
            dims={["Countries ↔", "Stages ↕"]}
            color="#3ace96"
            style={{ transform: `rotateY(-90deg) translateZ(${s}px)` }}
            onClick={onSelectView}
            size={s * 2}
            isBack
          />
          {/* Top */}
          <CubeFaceEl
            face="market_country"
            active={activeView}
            label="Market × Country"
            dims={["Markets ↔", "Countries ↕"]}
            color="#D4A04A"
            style={{ transform: `rotateX(90deg) translateZ(${s}px)` }}
            onClick={onSelectView}
            size={s * 2}
          />
          {/* Bottom */}
          <CubeFaceEl
            face="market_country"
            active={activeView}
            label="Market × Country"
            dims={["Markets ↔", "Countries ↕"]}
            color="#D4A04A"
            style={{ transform: `rotateX(-90deg) translateZ(${s}px)` }}
            onClick={onSelectView}
            size={s * 2}
            isBack
          />
        </div>
      </div>

      <p className="text-[10px] text-[#555]">Drag to rotate · Click a face to slice</p>

      {/* Legend buttons */}
      <div className="flex gap-3">
        {FACES.map((f) => (
          <button
            key={f.key}
            onClick={() => snapToFace(f.key)}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
              activeView === f.key ? "bg-[#1C1B1B] text-[#FAFAFA]" : "text-[#555] hover:text-[#888]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CubeFaceEl({ face, active, label, dims, color, style, onClick, size, isBack }: {
  face: CubeFace; active: CubeFace; label: string; dims: string[];
  color: string; style: React.CSSProperties; onClick: (f: CubeFace) => void;
  size: number; isBack?: boolean;
}) {
  const isActive = active === face;
  const alpha = isBack ? 1 : isActive ? 0.12 : 0.06;
  const borderAlpha = isBack ? 0.08 : isActive ? 0.35 : 0.1;

  return (
    <div
      onClick={(e) => { e.stopPropagation(); onClick(face); }}
      className="absolute flex flex-col items-center justify-center cursor-pointer"
      style={{
        ...style,
        width: size, height: size,
        backgroundColor: isBack ? "rgb(20, 20, 20)" : `rgba(${hexToRgb(color)}, ${alpha})`,
        border: `1px solid ${isBack ? "rgba(255,255,255,0.04)" : `rgba(${hexToRgb(color)}, ${borderAlpha})`}`,
        borderRadius: 8,
        backfaceVisibility: "hidden",
      }}
    >
      {!isBack && (
        <>
          <p className="text-xs font-medium text-[#FAFAFA]">{label}</p>
          <div className="mt-2 space-y-0.5 text-center">
            {dims.map((d) => <p key={d} className="text-[9px] text-[#888]">{d}</p>)}
          </div>
        </>
      )}
    </div>
  );
}

function hexToRgb(hex: string): string {
  const h = hex.replace("#", "");
  return `${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}`;
}
