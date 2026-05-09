"use client";

import { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  FileText, 
  Users, 
  BarChart3, 
  Settings, 
  Search, 
  Mic, 
  Eye, 
  Edit3,
  ChevronDown,
  CheckCircle,
  Clock,
  Loader,
  Files
} from 'lucide-react';
import Chatbot from '@/components/Chatbot';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({ total: 0, pending: 0, progress: 0, resolved: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [reportData, setReportData] = useState([]);

  useEffect(() => {
    fetchComplaints();
    if (activeTab === 'reports') fetchReportData();
  }, [page, search, activeTab]);

  const fetchReportData = async () => {
    try {
      const res = await fetch('/api/reports/districts');
      const data = await res.json();
      setReportData(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/complaints?page=${page}&search=${search}`);
      const data = await res.json();
      setComplaints(data.data || []);
      setTotal(data.total || 0);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleFileUpload = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        alert('File uploaded and database updated successfully!');
        fetchComplaints();
      } else {
        const err = await res.json();
        alert(`Upload failed: ${err.error}`);
      }
    } catch (err) {
      console.error(err);
      alert('Upload error occurred.');
    }
    setUploading(false);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-area" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
          <div className="logo-icon" style={{ width: '40px', height: '40px', background: 'var(--accent-blue)', borderRadius: '10px', display: 'grid', placeItems: 'center', color: 'white' }}>
            <ShieldCheck />
          </div>
          <div className="logo-text">
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>phqcomplaints</h1>
            <p style={{ fontSize: '0.75rem', opacity: 0.6 }}>Web Portal v2.0</p>
          </div>
        </div>

        <nav className="nav-links" style={{ listStyle: 'none', flex: 1 }}>
          <li className="nav-item" style={{ marginBottom: '0.5rem' }}>
            <a href="#" onClick={() => setActiveTab('overview')} className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`} style={{ 
              display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', 
              background: activeTab === 'overview' ? 'var(--accent-blue)' : 'transparent', 
              color: activeTab === 'overview' ? 'white' : 'hsla(0, 0%, 100%, 0.7)', 
              borderRadius: '8px', textDecoration: 'none' 
            }}>
              <LayoutDashboard size={20} />
              <span>Overview</span>
            </a>
          </li>
          <li className="nav-item" style={{ marginBottom: '0.5rem' }}>
            <a href="#" onClick={() => setActiveTab('complaints')} className={`nav-link ${activeTab === 'complaints' ? 'active' : ''}`} style={{ 
              display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', 
              background: activeTab === 'complaints' ? 'var(--accent-blue)' : 'transparent', 
              color: activeTab === 'complaints' ? 'white' : 'hsla(0, 0%, 100%, 0.7)', 
              borderRadius: '8px', textDecoration: 'none' 
            }}>
              <FileText size={20} />
              <span>Complaints</span>
            </a>
          </li>
          <li className="nav-item">
            <a href="#" onClick={() => setActiveTab('reports')} className={`nav-link ${activeTab === 'reports' ? 'active' : ''}`} style={{ 
              display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', 
              background: activeTab === 'reports' ? 'var(--accent-blue)' : 'transparent', 
              color: activeTab === 'reports' ? 'white' : 'hsla(0, 0%, 100%, 0.7)', 
              borderRadius: '8px', textDecoration: 'none' 
            }}>
              <BarChart3 size={20} />
              <span>Reports</span>
            </a>
          </li>
        </nav>

        <div className="sidebar-footer">
          <a href="#" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', color: 'hsla(0, 0%, 100%, 0.7)', textDecoration: 'none' }}>
            <Settings size={20} />
            <span>Settings</span>
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>
              {activeTab === 'overview' ? 'Dashboard Overview' : activeTab === 'complaints' ? 'Complaints Management' : 'District Reports'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Live Monitoring System</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <label className="upload-btn" style={{ 
              padding: '0.6rem 1.2rem', background: 'white', border: '1px solid #e2e8f0', 
              borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: 'var(--shadow-sm)'
            }}>
              <Files size={18} />
              {uploading ? 'Processing...' : 'Upload CSV'}
              <input type="file" accept=".csv" onChange={handleFileUpload} hidden disabled={uploading} />
            </label>
            <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'white', padding: '0.5rem 1rem', borderRadius: '30px', boxShadow: 'var(--shadow-sm)' }}>
              <div className="avatar" style={{ width: '32px', height: '32px', background: 'var(--accent-blue)', borderRadius: '50%', color: 'white', display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: '0.875rem' }}>JD</div>
              <div className="user-info">
                <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>Admin User</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>PHQ Unit</p>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        {activeTab === 'overview' && (
          <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <StatCard title="Total Complaints" value={stats.total} icon={<Files />} color="var(--accent-blue)" />
            <StatCard title="Pending" value={stats.pending} icon={<Clock />} color="var(--status-pending)" />
          </div>
        )}

        {/* Reports View */}
        {activeTab === 'reports' && (
          <section className="content-section fade-in" style={{ background: 'white', padding: '2rem', borderRadius: 'var(--border-radius)', boxShadow: 'var(--shadow-md)' }}>
            <h3 style={{ marginBottom: '2rem' }}>Complaints by District (Top 15)</h3>
            <div style={{ width: '100%', height: '400px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="districtName" 
                    angle={-45} 
                    textAnchor="end" 
                    interval={0} 
                    fontSize={12}
                    tick={{ fill: 'var(--text-secondary)' }}
                  />
                  <YAxis fontSize={12} tick={{ fill: 'var(--text-secondary)' }} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-lg)' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {reportData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? 'var(--accent-blue)' : '#94a3b8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                * This chart shows the distribution of complaints across various districts in Haryana. PANIPAT, GURUGRAM, and FARIDABAD typically show higher volumes.
              </p>
            </div>
          </section>
        )}

        {/* Complaints Table Section */}
        {(activeTab === 'overview' || activeTab === 'complaints') && (
          <section className="content-section fade-in" style={{ background: 'white', padding: '1.5rem', borderRadius: 'var(--border-radius)', boxShadow: 'var(--shadow-md)', minHeight: activeTab === 'complaints' ? '600px' : 'auto' }}>
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3>{activeTab === 'overview' ? 'Recent Complaints' : 'All Complaints'} ({total})</h3>
            <div className="search-box" style={{ position: 'relative' }}>
              <Search className="search-icon" size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder="Search by ID or Name..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ padding: '0.75rem 1rem 0.75rem 2.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', width: '300px', outline: 'none' }}
              />
              <button style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <Mic size={18} />
              </button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', borderBottom: '1px solid #f1f5f9' }}>Complaint ID</th>
                  <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', borderBottom: '1px solid #f1f5f9' }}>Date</th>
                  <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', borderBottom: '1px solid #f1f5f9' }}>District</th>
                  <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', borderBottom: '1px solid #f1f5f9' }}>Applicant</th>
                  <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', borderBottom: '1px solid #f1f5f9' }}>Status</th>
                  <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', borderBottom: '1px solid #f1f5f9' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c: any) => (
                  <tr key={c.id} className="fade-in">
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--accent-blue)', borderBottom: '1px solid #f1f5f9' }}>{c.complRegNum}</td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>{c.complRegDt?.split(' ')[0]}</td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>{c.districtName}</td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>{c.firstName} {c.lastName}</td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                      <span className={`status-badge ${c.statusGroup}`} style={{ padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, background: c.statusGroup === 'resolved' ? '#f0fdf4' : '#fff7ed', color: c.statusGroup === 'resolved' ? 'var(--status-resolved)' : 'var(--status-progress)' }}>
                        {c.statusGroup}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                      <button style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><Eye size={18} /></button>
                      <button style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><Edit3 size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}>Previous</button>
            <span style={{ display: 'flex', alignItems: 'center' }}>Page {page}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={complaints.length < 10} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}>Next</button>
          </div>
        </section>
        )}
      </main>
      <Chatbot />
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  return (
    <div className="stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: 'var(--border-radius)', boxShadow: 'var(--shadow-md)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderLeft: `4px solid ${color}` }}>
      <div className="stat-info">
        <h3 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{title}</h3>
        <p className="stat-value" style={{ fontSize: '1.75rem', fontWeight: 700 }}>{value}</p>
      </div>
      <div className="stat-icon" style={{ padding: '0.75rem', borderRadius: '12px', background: '#f8fafc', color: color }}>
        {icon}
      </div>
    </div>
  );
}
