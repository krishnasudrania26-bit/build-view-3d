import React from "react";
import { useMemo, useState } from "react";
import { Stage, Layer, Rect, Text, Group, Line } from "react-konva";
import { Plus, Trash2, DoorOpen, AppWindow, Save, Ruler, Grid3X3, Home } from "lucide-react";
import "./FloorPlan.css";
import HousePreview from "./HousePreview.jsx";

const SCALE = 48, WIDTH = 850, HEIGHT = 540;
const starter = [
  { id: 1, name: "Living Room", x: 55, y: 65, w: 5, h: 4, doors: 1, windows: 1 },
  { id: 2, name: "Bedroom 1", x: 355, y: 65, w: 4, h: 3.5, doors: 1, windows: 1 },
  { id: 3, name: "Kitchen", x: 55, y: 300, w: 3, h: 3, doors: 1, windows: 0 }
];

export default function FloorPlan() {
  const [rooms, setRooms] = useState(() => {
    try { return JSON.parse(localStorage.getItem("buildview-plan")) || starter; }
    catch { return starter; }
  });
  const [selectedId, setSelectedId] = useState(1);
  const [saved, setSaved] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [floorRate, setFloorRate] = useState(1200);
  const [paintRate, setPaintRate] = useState(280);
  const [paintCoverage, setPaintCoverage] = useState(10);
  const [paintCoats, setPaintCoats] = useState(2);
  const selected = rooms.find(r => r.id === selectedId);
  const area = useMemo(() => rooms.reduce((sum, r) => sum + r.w * r.h, 0), [rooms]);
  const estimate = useMemo(() => {
    const wallArea = rooms.reduce((sum, room) => {
      const gross = 2 * (room.w + room.h) * 2.8;
      const openings = (Number(room.doors) || 0) * 1.8 + (Number(room.windows) || 0) * 1.2;
      return sum + Math.max(0, gross - openings);
    }, 0);
    const litres = wallArea * paintCoats / Math.max(1, paintCoverage);
    const flooring = area * floorRate;
    const painting = litres * paintRate;
    return { wallArea, litres, flooring, painting, total: flooring + painting };
  }, [rooms, area, floorRate, paintRate, paintCoverage, paintCoats]);
  if (show3D) return <HousePreview rooms={rooms} onBack={() => setShow3D(false)} />;
  function update(id, patch) { setRooms(current => current.map(r => r.id === id ? {...r, ...patch} : r)); setSaved(false); }
  function addRoom() {
    const room = { id: Date.now(), name: "New Room", x: 80 + (rooms.length % 4) * 65, y: 80 + (rooms.length % 3) * 65, w: 4, h: 3, doors: 0, windows: 0 };
    setRooms(current => [...current, room]); setSelectedId(room.id); setSaved(false);
  }
  function save() { localStorage.setItem("buildview-plan", JSON.stringify(rooms)); setSaved(true); }
  function remove() { if (!selected) return; setRooms(current => current.filter(r => r.id !== selectedId)); setSelectedId(null); setSaved(false); }
  const grid = [];
  for (let x=0; x<=WIDTH; x+=24) grid.push(<Line key={"x"+x} points={[x,0,x,HEIGHT]} stroke="#292b32" strokeWidth={1} listening={false}/>);
  for (let y=0; y<=HEIGHT; y+=24) grid.push(<Line key={"y"+y} points={[0,y,WIDTH,y]} stroke="#292b32" strokeWidth={1} listening={false}/>);
  return <section className="floor-editor">
    <header className="editor-header"><div><span className="gold-label">BUILDVIEW 3D / DESIGN STUDIO</span><h1>Floor Plan Editor</h1><p>Arrange rectangular rooms and define their dimensions.</p></div><div className="editor-header-actions"><button className="preview-3d-button" onClick={() => setShow3D(true)}>View in 3D</button><button className="editor-save" onClick={save}><Save size={16}/>{saved ? "Saved" : "Save Plan"}</button></div></header>
    <div className="editor-workspace">
      <aside className="editor-tools"><span className="panel-label">DRAWING TOOLS</span><button className="tool-button" onClick={addRoom}><Plus size={17}/> Add Room</button><button className="tool-button" disabled={!selected} onClick={() => selected && update(selectedId,{doors:selected.doors+1})}><DoorOpen size={17}/> Add Door</button><button className="tool-button" disabled={!selected} onClick={() => selected && update(selectedId,{windows:selected.windows+1})}><AppWindow size={17}/> Add Window</button><button className="tool-button danger" disabled={!selected} onClick={remove}><Trash2 size={17}/> Delete Room</button><div className="tool-divider"/><span className="panel-label">PLAN SUMMARY</span><div className="editor-summary"><span>Rooms</span><strong>{rooms.length}</strong></div><div className="editor-summary"><span>Floor area</span><strong>{area.toFixed(2)} m²</strong></div></aside>
      <section className="drawing-area"><div className="canvas-toolbar"><span><Grid3X3 size={14}/> GRID VIEW</span><span>Metric · 1 unit = 1 metre</span></div><div className="canvas-scroll"><Stage width={WIDTH} height={HEIGHT}><Layer listening={false}>{grid}</Layer><Layer>{rooms.map(room=><Group key={room.id} x={room.x} y={room.y} draggable onClick={()=>setSelectedId(room.id)} onTap={()=>setSelectedId(room.id)} onDragEnd={e=>update(room.id,{x:Math.max(0,e.target.x()),y:Math.max(0,e.target.y())})}><Rect width={room.w*SCALE} height={room.h*SCALE} fill={selectedId===room.id?"#393127":"#25272e"} stroke={selectedId===room.id?"#d1ad70":"#85858e"} strokeWidth={selectedId===room.id?3:2}/><Text text={room.name} x={4} y={room.h*SCALE/2-17} width={room.w*SCALE-8} align="center" fontSize={13} fill="#f3eee4"/><Text text={room.w+"m × "+room.h+"m"} x={4} y={room.h*SCALE/2+5} width={room.w*SCALE-8} align="center" fontSize={11} fill="#d1ad70"/><Text text={"D:"+room.doors+"  W:"+room.windows} x={4} y={room.h*SCALE-20} width={room.w*SCALE-8} align="center" fontSize={10} fill="#83b9d8"/></Group>)}</Layer></Stage></div><div className="canvas-footer"><span>TOP VIEW · METRIC UNITS</span><span>{rooms.length} rooms</span></div></section>
      <aside className="properties-panel"><span className="panel-label">ROOM PROPERTIES</span>{selected ? <><label>Room name</label><input value={selected.name} onChange={e=>update(selectedId,{name:e.target.value})}/><label>Width (metres)</label><input type="number" min="1" max="15" step="0.5" value={selected.w} onChange={e=>update(selectedId,{w:Math.max(1,Number(e.target.value))})}/><label>Length (metres)</label><input type="number" min="1" max="15" step="0.5" value={selected.h} onChange={e=>update(selectedId,{h:Math.max(1,Number(e.target.value))})}/><div className="property-divider"/><div className="property-stat"><span>Room area</span><strong>{(selected.w*selected.h).toFixed(2)} m²</strong></div><div className="property-stat"><span>Doors</span><strong>{selected.doors}</strong></div><div className="property-stat"><span>Windows</span><strong>{selected.windows}</strong></div></> : <p className="no-selection">Select a room to edit its properties.</p>}<div className="room-list"><span className="panel-label">ROOM LIST</span>{rooms.map(r=><button key={r.id} className={"room-list-item "+(selectedId===r.id?"active":"")} onClick={()=>setSelectedId(r.id)}><Home size={14}/>{r.name}</button>)}</div></aside>
    </div>
    <section className="estimate-panel">
      <div className="estimate-heading">
        <div><span className="gold-label">PROJECT COSTING</span><h2>Quick material estimate</h2><p>Adjust local rates to estimate flooring and wall-paint costs.</p></div>
        <div className="estimate-total"><span>ESTIMATED TOTAL</span><strong>₹{Math.round(estimate.total).toLocaleString("en-IN")}</strong></div>
      </div>
      <div className="estimate-controls">
        <label>Flooring rate / m² (₹)<input type="number" min="0" value={floorRate} onChange={e=>setFloorRate(Math.max(0,Number(e.target.value)))}/></label>
        <label>Paint rate / litre (₹)<input type="number" min="0" value={paintRate} onChange={e=>setPaintRate(Math.max(0,Number(e.target.value)))}/></label>
        <label>Coverage (m² / litre)<input type="number" min="1" value={paintCoverage} onChange={e=>setPaintCoverage(Math.max(1,Number(e.target.value)))}/></label>
        <label>Paint coats<input type="number" min="1" max="5" value={paintCoats} onChange={e=>setPaintCoats(Math.max(1,Math.min(5,Number(e.target.value))))}/></label>
      </div>
      <div className="estimate-breakdown">
        <div><span>Floor area</span><strong>{area.toFixed(2)} m²</strong><small>Flooring · ₹{Math.round(estimate.flooring).toLocaleString("en-IN")}</small></div>
        <div><span>Estimated paintable wall area</span><strong>{estimate.wallArea.toFixed(2)} m²</strong><small>Paint needed · {estimate.litres.toFixed(1)} litres</small></div>
        <div><span>Painting cost</span><strong>₹{Math.round(estimate.painting).toLocaleString("en-IN")}</strong><small>Based on your selected paint rate</small></div>
      </div>
      <p className="estimate-disclaimer">Planning estimate only. Excludes labour, primer, ceilings, wastage, taxes, doors/windows finishing, plumbing, electrical work and structural construction. Verify quantities and rates on site.</p>
    </section>
  </section>;
}