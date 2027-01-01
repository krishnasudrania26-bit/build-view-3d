import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Html } from "@react-three/drei";
import { ArrowLeft, RotateCcw } from "lucide-react";
import "./HousePreview.css";

const WALL = "#d7d0c4";

function Door({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[0.88, 2.1, 0.09]} />
        <meshStandardMaterial color="#704a31" roughness={0.65} />
      </mesh>
      <mesh position={[0.29, 1.05, 0.052]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#d8b46f" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.12, 0]}>
        <boxGeometry args={[1.02, 0.08, 0.16]} />
        <meshStandardMaterial color="#c7a77b" />
      </mesh>
    </group>
  );
}

function Window({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 1.65, 0]}>
        <boxGeometry args={[1.25, 1.05, 0.045]} />
        <meshStandardMaterial color="#8fc6d8" transparent opacity={0.72} roughness={0.15} metalness={0.12} />
      </mesh>
      {[-0.66, 0.66].map(x => <mesh key={x} position={[x, 1.65, 0.035]}><boxGeometry args={[0.07, 1.18, 0.09]} /><meshStandardMaterial color="#eee4d3" /></mesh>)}
      {[-0.56, 0.56].map(y => <mesh key={y} position={[0, 1.65 + y, 0.035]}><boxGeometry args={[1.38, 0.07, 0.09]} /><meshStandardMaterial color="#eee4d3" /></mesh>)}
      <mesh position={[0, 1.65, 0.085]}><boxGeometry args={[0.045, 1.05, 0.04]} /><meshStandardMaterial color="#eee4d3" /></mesh>
    </group>
  );
}

function Bed({ width, depth }) {
  const w = Math.min(width * 0.68, 2.15);
  const d = Math.min(depth * 0.62, 2.25);
  return <group position={[0, 0, 0]}>
    <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[w, 0.42, d]} /><meshStandardMaterial color="#765b48" /></mesh>
    <mesh position={[0, 0.52, 0]}><boxGeometry args={[w * 0.96, 0.12, d * 0.94]} /><meshStandardMaterial color="#e5dfd3" roughness={0.95} /></mesh>
    <mesh position={[0, 0.63, -d * 0.31]}><boxGeometry args={[w * 0.42, 0.13, d * 0.2]} /><meshStandardMaterial color="#b7a9a0" /></mesh>
    <mesh position={[0, 0.68, -d / 2 + 0.1]}><boxGeometry args={[w * 1.04, 0.82, 0.13]} /><meshStandardMaterial color="#604735" /></mesh>
    <mesh position={[w / 2 + 0.35, 0.32, -d * 0.25]} castShadow><boxGeometry args={[0.48, 0.62, 0.48]} /><meshStandardMaterial color="#987b60" /></mesh>
  </group>;
}

function Sofa({ width }) {
  const w = Math.min(width * 0.65, 2.35);
  return <group position={[0, 0, 0]}>
    <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[w, 0.48, 0.85]} /><meshStandardMaterial color="#777b79" /></mesh>
    <mesh position={[0, 0.65, -0.34]} castShadow><boxGeometry args={[w, 0.72, 0.2]} /><meshStandardMaterial color="#555e5d" /></mesh>
    {[-w * 0.43, w * 0.43].map(x => <mesh key={x} position={[x, 0.58, 0]}><boxGeometry args={[0.18, 0.55, 0.95]} /><meshStandardMaterial color="#5f6866" /></mesh>)}
    <mesh position={[0, 0.2, 1.0]} castShadow><boxGeometry args={[Math.min(1.15, w * 0.7), 0.35, 0.65]} /><meshStandardMaterial color="#9b7955" /></mesh>
  </group>;
}

function Kitchen({ width, depth }) {
  const counterW = Math.min(width * 0.72, 2.6);
  return <group position={[0, 0, 0]}>
    <mesh position={[0, 0.48, -depth * 0.28]} castShadow><boxGeometry args={[counterW, 0.9, 0.62]} /><meshStandardMaterial color="#9a9a95" /></mesh>
    <mesh position={[0, 0.96, -depth * 0.28]}><boxGeometry args={[counterW + 0.06, 0.08, 0.68]} /><meshStandardMaterial color="#ded8ca" roughness={0.35} /></mesh>
    <mesh position={[0, 1.02, -depth * 0.28]}><boxGeometry args={[0.58, 0.025, 0.34]} /><meshStandardMaterial color="#45484a" metalness={0.3} roughness={0.3} /></mesh>
    <mesh position={[0, 0.48, depth * 0.22]} castShadow><boxGeometry args={[Math.min(1.0, width * 0.35), 0.9, 0.55]} /><meshStandardMaterial color="#765b43" /></mesh>
  </group>;
}

function DiningTable({ width, depth }) {
  const w = Math.min(width * 0.48, 1.55);
  return <group>
    <mesh position={[0, 0.78, 0]} castShadow><boxGeometry args={[w, 0.12, Math.min(depth * 0.35, 1.0)]} /><meshStandardMaterial color="#9a704b" /></mesh>
    {[[-w/2+0.12,-0.35],[w/2-0.12,-0.35],[-w/2+0.12,0.35],[w/2-0.12,0.35]].map(([x,z],i)=><mesh key={i} position={[x,0.39,z]}><boxGeometry args={[0.09,0.78,0.09]}/><meshStandardMaterial color="#604a37"/></mesh>)}
  </group>;
}

function RoomFurniture({ room, width, depth }) {
  const name = room.name.toLowerCase();
  if (name.includes("bed")) return <Bed width={width} depth={depth} />;
  if (name.includes("living") || name.includes("lounge") || name.includes("family")) return <Sofa width={width} />;
  if (name.includes("kitchen")) return <Kitchen width={width} depth={depth} />;
  return <DiningTable width={width} depth={depth} />;
}

function RoomModel({ room }) {
  const width = Math.max(1, Number(room.w) || 1);
  const depth = Math.max(1, Number(room.h) || 1);
  const height = 2.8;
  const x = (Number(room.x) || 0) / 48 + width / 2;
  const z = (Number(room.y) || 0) / 48 + depth / 2;
  const doors = Math.max(0, Math.min(4, Number(room.doors) || 0));
  const windows = Math.max(0, Math.min(4, Number(room.windows) || 0));
  const doorPositions = Array.from({ length: doors }, (_, i) => (i - (doors - 1) / 2) * Math.min(1.25, width / Math.max(doors, 1)));
  const windowPositions = Array.from({ length: windows }, (_, i) => (i - (windows - 1) / 2) * Math.min(1.45, width / Math.max(windows, 1)));
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[width, 0.08, depth]} /><meshStandardMaterial color={room.floorColor || "#9b8973"} roughness={0.82} /></mesh>
      <mesh position={[0, height / 2, -depth / 2]} castShadow><boxGeometry args={[width, height, 0.12]} /><meshStandardMaterial color={WALL} roughness={0.9} /></mesh>
      <mesh position={[-width / 2, height / 2, 0]} castShadow><boxGeometry args={[0.12, height, depth]} /><meshStandardMaterial color={WALL} roughness={0.9} /></mesh>
      <mesh position={[width / 2, height / 2, 0]} castShadow><boxGeometry args={[0.12, height, depth]} /><meshStandardMaterial color={WALL} roughness={0.9} /></mesh>
      <mesh position={[0, height / 2, depth / 2]} castShadow><boxGeometry args={[width, height, 0.12]} /><meshStandardMaterial color={WALL} roughness={0.9} /></mesh>
      <RoomFurniture room={room} width={width} depth={depth} />
      {doorPositions.map((offset, i) => <Door key={"door"+i} position={[offset, 0.08, depth / 2 + 0.075]} />)}
      {windowPositions.map((offset, i) => <Window key={"window"+i} position={[offset, 0, depth / 2 + 0.075]} />)}
      <Html position={[0, 2.95, 0]} center distanceFactor={13} style={{ color: "#f4e7cd", fontSize: "11px", whiteSpace: "nowrap", pointerEvents: "none", textShadow: "0 1px 4px #000" }}>{room.name}</Html>
    </group>
  );
}

function HouseScene({ rooms }) {
  const center = rooms.length ? rooms.reduce((acc, room) => {
    const w = Number(room.w) || 1, h = Number(room.h) || 1;
    acc.x += (Number(room.x) || 0) / 48 + w / 2;
    acc.z += (Number(room.y) || 0) / 48 + h / 2;
    return acc;
  }, { x: 0, z: 0 }) : { x: 4, z: 4 };
  const target = [center.x / Math.max(rooms.length, 1), 1, center.z / Math.max(rooms.length, 1)];
  return <>
    <color attach="background" args={["#17191e"]} />
    <ambientLight intensity={1.15} />
    <directionalLight position={[8, 12, 7]} intensity={2.1} castShadow />
    <pointLight position={[-6, 7, -5]} intensity={55} color="#e8c58b" />
    {rooms.map(room => <RoomModel key={room.id} room={room} />)}
    <gridHelper args={[40, 40, "#55504a", "#34363d"]} position={[0, -0.02, 0]} />
    <ContactShadows position={[0, -0.04, 0]} opacity={0.35} scale={35} blur={2.5} far={12} />
    <OrbitControls makeDefault target={target} minDistance={3} maxDistance={45} maxPolarAngle={Math.PI / 2.05} />
  </>;
}

export default function HousePreview({ rooms, onBack }) {
  return <section className="house-preview">
    <header className="preview-header">
      <div><span className="gold-label">BUILDVIEW 3D / LIVE MODEL</span><h1>3D House Preview</h1><p>Drag to orbit · Scroll to zoom · Right-click to pan</p></div>
      <button className="preview-back" onClick={onBack}><ArrowLeft size={16} /> Back to 2D Plan</button>
    </header>
    <div className="preview-stage">
      <Canvas shadows camera={{ position: [11, 10, 12], fov: 42 }}>
        <Suspense fallback={null}><HouseScene rooms={rooms} /></Suspense>
      </Canvas>
      <div className="preview-hint"><RotateCcw size={14} /> 3D INTERACTIVE VIEW</div>
    </div>
    <div className="preview-note">Furniture is selected automatically from room names. Door and window markers visualize the counts in your 2D plan; their exact wall positions and construction openings are not yet editable.</div>
  </section>;
}
