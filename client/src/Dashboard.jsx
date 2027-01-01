import React from "react";
import { useMemo, useState } from "react";
import { Box, LayoutDashboard, FolderKanban, Users, Settings, Ruler, Plus, Search, Bell, ArrowUpRight, Clock3, CheckCircle2, MoreHorizontal, Home, X } from "lucide-react";
import FloorPlan from "./FloorPlan.jsx";
import "./Dashboard.css";

const starterProjects = [
  { id: 1, name: "Modern Residence", location: "Jaipur, Rajasthan", type: "2BHK House", status: "In Progress", progress: 65, date: "Updated today", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900" },
  { id: 2, name: "Luxury Villa", location: "Udaipur, Rajasthan", type: "3BHK Villa", status: "Completed", progress: 100, date: "Updated yesterday", image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=900" },
  { id: 3, name: "Family Home", location: "Jaipur, Rajasthan", type: "2BHK House", status: "Planning", progress: 20, date: "Updated 2 days ago", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900" }
];

export default function Dashboard() {
  const [projects, setProjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem("buildview-projects")) || starterProjects; }
    catch { return starterProjects; }
  });
  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("2BHK House");

  const filtered = useMemo(() => projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [projects, search]);
  function createProject(event) {
    event.preventDefault();
    const next = [{ id: Date.now(), name: name.trim(), location: location.trim() || "Location not specified", type, status: "Planning", progress: 0, date: "Created just now", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900" }, ...projects];
    setProjects(next);
    localStorage.setItem("buildview-projects", JSON.stringify(next));
    setName(""); setLocation(""); setType("2BHK House"); setShowModal(false); setActiveTab("Projects");
  }
  const nav = [
    ["Overview", LayoutDashboard], ["Projects", FolderKanban],
    ["Floor Planner", Ruler], ["Clients", Users], ["Settings", Settings]
  ];

  return <div className="dashboard">
    <aside className="sidebar">
      <a className="dash-logo" href="#" onClick={() => setActiveTab("Overview")}><Box size={25}/> BUILDVIEW <span>3D</span></a>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-navigation">{nav.map(([label, Icon]) => <button key={label} className={activeTab === label ? "side-link active" : "side-link"} onClick={() => setActiveTab(label)}><Icon size={18}/>{label}</button>)}</nav>
      <div className="sidebar-bottom"><div className="profile-avatar">B</div><div><strong>Builder Workspace</strong><small>Local demo</small></div></div>
    </aside>
    <main className="dashboard-main">
      <header className="dash-header">
        <div><span className="breadcrumb">WORKSPACE / {activeTab.toUpperCase()}</span><h2>{activeTab}</h2></div>
        <div className="header-actions"><label className="search-box"><Search size={17}/><input placeholder="Search projects..." value={search} onChange={e => setSearch(e.target.value)}/></label><button className="notification-button" aria-label="Notifications"><Bell size={19}/></button></div>
      </header>

      {activeTab === "Floor Planner" ? <FloorPlan /> : <>
        {activeTab === "Overview" && <>
          <section className="welcome-section"><div><span className="gold-label">YOUR DESIGN WORKSPACE</span><h1>Good to see you again.</h1><p>Manage your projects and bring your architectural ideas to life.</p></div><button className="create-button" onClick={() => setShowModal(true)}><Plus size={18}/> Create Project</button></section>
          <section className="stats-grid"><Stat title="Total Projects" value={projects.length} icon={FolderKanban}/><Stat title="In Progress" value={projects.filter(p => p.status === "In Progress").length} icon={Clock3}/><Stat title="Completed" value={projects.filter(p => p.status === "Completed").length} icon={CheckCircle2}/><Stat title="Planning" value={projects.filter(p => p.status === "Planning").length} icon={Ruler}/></section>
        </>}
        {activeTab === "Projects" && <section className="welcome-section"><div><span className="gold-label">PROJECT MANAGEMENT</span><h1>Your projects.</h1><p>Explore and manage your house designs.</p></div><button className="create-button" onClick={() => setShowModal(true)}><Plus size={18}/> Create Project</button></section>}
        {activeTab === "Clients" && <section className="welcome-section"><div><span className="gold-label">COLLABORATION</span><h1>Client workspace.</h1><p>Client management and shared project access are coming in a later milestone.</p></div></section>}
        {activeTab === "Settings" && <section className="welcome-section"><div><span className="gold-label">PREFERENCES</span><h1>Workspace settings.</h1><p>Account and profile settings will be connected with authentication later.</p></div></section>}
        <section className="projects-section"><div className="projects-heading"><div><span className="gold-label">YOUR WORKSPACE</span><h2>{activeTab === "Overview" ? "Recent Projects" : "All Projects"}</h2></div><span className="project-count">{filtered.length} PROJECTS</span></div>
          <div className="projects-grid">{filtered.map(p => <article className="project-card" key={p.id}><div className="project-image"><img src={p.image} alt={p.name}/><span className={"status " + p.status.toLowerCase().replace(" ", "-")}>{p.status}</span><button className="project-more" aria-label="Project options"><MoreHorizontal size={19}/></button></div><div className="project-details"><div className="project-type">{p.type}</div><h3>{p.name}</h3><p><Home size={14}/> {p.location}</p><div className="progress-info"><span>Project progress</span><strong>{p.progress}%</strong></div><div className="progress-track"><div style={{width: p.progress + "%"}}/></div><div className="project-footer"><span>{p.date}</span><button aria-label={"Open " + p.name} onClick={() => setActiveTab("Floor Planner")}><ArrowUpRight size={18}/></button></div></div></article>)}</div>
          {filtered.length === 0 && <div className="empty-state"><FolderKanban size={32}/><h3>No projects found</h3><p>Try another search or create a new project.</p></div>}
        </section>
      </>}
    </main>
    {showModal && <div className="modal-backdrop" onClick={() => setShowModal(false)}><form className="project-modal" onSubmit={createProject} onClick={e => e.stopPropagation()}><div className="modal-heading"><div><span className="gold-label">NEW WORKSPACE</span><h2>Create a project</h2></div><button type="button" onClick={() => setShowModal(false)} aria-label="Close"><X size={20}/></button></div><label>Project name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. My Dream Home"/><label>Location</label><input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Jaipur, Rajasthan"/><label>Property type</label><select value={type} onChange={e => setType(e.target.value)}><option>1BHK House</option><option>2BHK House</option><option>3BHK House</option><option>4BHK House</option><option>Villa</option><option>Custom Property</option></select><button className="create-button modal-submit" type="submit"><Plus size={17}/> Create Project</button></form></div>}
  </div>;
}

function Stat({ title, value, icon: Icon }) {
  return <div className="stat-card"><div className="stat-top"><span>{title}</span><Icon size={19}/></div><h2>{value}</h2><small>Current workspace</small></div>;
}