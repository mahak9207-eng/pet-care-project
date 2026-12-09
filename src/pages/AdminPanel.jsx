import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Database,
  RefreshCw,
  Trash2,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Clock,
  PawPrint,
  Building2,
  CalendarCheck2,
  FileText,
  Bell,
  BookOpen,
  Download,
  Lock,
  LogOut,
  Search,
  IndianRupee,
  AlertTriangle,
  Sparkles,
  Server,
  ArrowLeft
} from 'lucide-react';
import { usePetCare } from '../context/PetCareContext';
import { Modal } from '../components/Modal';

export const AdminPanel = ({ onOpenAddPetModal, onOpenAddRecordModal, onOpenBookingModal }) => {
  const {
    pets,
    clinics,
    appointments,
    reminders,
    healthRecords,
    careResources,
    dbStatus,
    dbInfo,
    isSyncing,
    refreshFromDatabase,
    deletePet,
    addClinic,
    deleteClinic,
    updateAppointmentStatus,
    deleteAppointment,
    deleteHealthRecord,
    toggleReminder,
    deleteReminder,
    addCareResource,
    deleteCareResource,
    resetToSampleData
  } = usePetCare();

  // Simple session-based Admin Login Gate
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('petcare_admin_auth') === 'true';
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Admin navigation tab
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [aptStatusFilter, setAptStatusFilter] = useState('All');

  // Add Clinic Modal State
  const [isAddClinicOpen, setIsAddClinicOpen] = useState(false);
  const [clinicForm, setClinicForm] = useState({
    name: '',
    city: '',
    address: '',
    leadDoctor: '',
    consultationFee: '650',
    phone: '+91 98100 12345',
    email: '',
    specialties: 'General Practice, Vaccines, Surgery',
    openHours: 'Mon - Sat: 9:00 AM - 7:00 PM',
    badge: 'Verified Clinic'
  });

  // Add Care Resource Modal State
  const [isAddResourceOpen, setIsAddResourceOpen] = useState(false);
  const [resourceForm, setResourceForm] = useState({
    title: '',
    category: 'Preventive Health',
    author: 'Dr. Rajesh Sharma, MVSc',
    readTime: '4 min read',
    summary: '',
    content: '',
    tags: 'Wellness, India, PetCare'
  });

  // Compute live revenue & stats across all pages
  const stats = useMemo(() => {
    const clinicFeeMap = {};
    clinics.forEach(c => {
      clinicFeeMap[c.id] = c.consultationFee || 600;
    });

    const estimatedRevenue = appointments
      .filter(a => a.status !== 'Cancelled')
      .reduce((sum, apt) => sum + (clinicFeeMap[apt.clinicId] || 650), 0);

    const confirmedApts = appointments.filter(a => a.status === 'Confirmed').length;
    const completedApts = appointments.filter(a => a.status === 'Completed').length;
    const cancelledApts = appointments.filter(a => a.status === 'Cancelled').length;
    const pendingReminders = reminders.filter(r => !r.completed).length;

    const speciesBreakdown = pets.reduce((acc, p) => {
      acc[p.species] = (acc[p.species] || 0) + 1;
      return acc;
    }, {});

    return {
      estimatedRevenue,
      confirmedApts,
      completedApts,
      cancelledApts,
      pendingReminders,
      speciesBreakdown,
      totalDocuments: pets.length + clinics.length + appointments.length + healthRecords.length + reminders.length + careResources.length
    };
  }, [pets, clinics, appointments, reminders, healthRecords, careResources]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginEmail.trim().toLowerCase() === 'admin@petcare360.in' && loginPassword === 'admin123') {
      sessionStorage.setItem('petcare_admin_auth', 'true');
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid admin email or password. Please try again.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('petcare_admin_auth');
    setIsAuthenticated(false);
    setLoginEmail('');
    setLoginPassword('');
    setShowPassword(false);
  };

  const handleAddClinicSubmit = (e) => {
    e.preventDefault();
    if (!clinicForm.name || !clinicForm.city) return;
    addClinic(clinicForm);
    setIsAddClinicOpen(false);
    setClinicForm({
      name: '',
      city: '',
      address: '',
      leadDoctor: '',
      consultationFee: '650',
      phone: '+91 98100 12345',
      email: '',
      specialties: 'General Practice, Vaccines, Surgery',
      openHours: 'Mon - Sat: 9:00 AM - 7:00 PM',
      badge: 'Verified Clinic'
    });
  };

  const handleAddResourceSubmit = (e) => {
    e.preventDefault();
    if (!resourceForm.title || !resourceForm.summary) return;
    addCareResource(resourceForm);
    setIsAddResourceOpen(false);
    setResourceForm({
      title: '',
      category: 'Preventive Health',
      author: 'Dr. Rajesh Sharma, MVSc',
      readTime: '4 min read',
      summary: '',
      content: '',
      tags: 'Wellness, India, PetCare'
    });
  };

  const handleExportJSON = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      source: dbStatus === 'mongodb' ? `MongoDB Atlas (${dbInfo.databaseName})` : 'LocalStorage Fallback',
      collections: {
        pets,
        clinics,
        appointments,
        healthRecords,
        reminders,
        careResources
      }
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `petcare360-database-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filtered Lists for Tables
  const q = searchQuery.toLowerCase();
  const filteredPets = pets.filter(p =>
    p.name.toLowerCase().includes(q) ||
    (p.breed || '').toLowerCase().includes(q) ||
    (p.species || '').toLowerCase().includes(q)
  );
  const filteredClinics = clinics.filter(c =>
    c.name.toLowerCase().includes(q) ||
    (c.city || '').toLowerCase().includes(q) ||
    (c.leadDoctor || '').toLowerCase().includes(q)
  );
  const filteredAppointments = appointments.filter(a => {
    const matchesSearch =
      (a.petName || '').toLowerCase().includes(q) ||
      (a.clinicName || '').toLowerCase().includes(q) ||
      (a.bookingRef || '').toLowerCase().includes(q) ||
      (a.service || '').toLowerCase().includes(q);
    const matchesStatus = aptStatusFilter === 'All' || a.status === aptStatusFilter;
    return matchesSearch && matchesStatus;
  });
  const filteredRecords = healthRecords.filter(r =>
    (r.petName || '').toLowerCase().includes(q) ||
    (r.category || '').toLowerCase().includes(q) ||
    (r.clinic || '').toLowerCase().includes(q)
  );
  const filteredReminders = reminders.filter(r =>
    (r.title || '').toLowerCase().includes(q) ||
    (r.petName || '').toLowerCase().includes(q) ||
    (r.category || '').toLowerCase().includes(q)
  );
  const filteredResources = careResources.filter(r =>
    (r.title || '').toLowerCase().includes(q) ||
    (r.category || '').toLowerCase().includes(q) ||
    (r.author || '').toLowerCase().includes(q)
  );

  // Admin Login View
  if (!isAuthenticated) {
    return (
      <div className="container" style={{ paddingTop: '3.5rem', maxWidth: '480px' }}>
        <div className="card" style={{ padding: '2.25rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #0d9488, #14b8a6)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}
            >
              <Lock size={26} />
            </div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '0.35rem' }}>PetCare360 Admin Panel</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Authorized administrator access only. Sign in with your credentials to manage website content and database records.
            </p>
          </div>

          {loginError && (
            <div style={{ background: 'var(--danger-light)', color: '#991b1b', padding: '0.75rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} autoComplete="off">
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.78rem', letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Admin Email
              </label>
              <input
                type="email"
                className="form-input"
                placeholder="Enter admin email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.78rem', letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter admin password"
                  style={{ paddingRight: '4.25rem' }}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  style={{
                    position: 'absolute',
                    right: '0.85rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0.2rem 0.3rem'
                  }}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', marginTop: '0.35rem' }}>
              <ShieldCheck size={18} />
              <span>Sign In to Admin Panel</span>
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <Link to="/" style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
              <ArrowLeft size={15} />
              <span>Back to PetCare360 Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Dedicated Standalone Admin Top Bar */}
      <header
        style={{
          background: '#0f172a',
          color: 'white',
          borderBottom: '1px solid #1e293b',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '4rem', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="brand-icon-box" style={{ width: '2.1rem', height: '2.1rem' }}>
              <ShieldCheck size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.1 }}>
                PetCare<span style={{ color: '#5eead4' }}>360</span> Admin
              </div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Private Management Portal</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link
              to="/"
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.18)' }}
            >
              <ArrowLeft size={14} />
              <span>View Public Site</span>
            </Link>
            <button
              className="btn btn-sm"
              style={{ background: 'rgba(239,68,68,0.18)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.35)' }}
              onClick={handleLogout}
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container" style={{ paddingTop: '2rem' }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem' }}>
              <ShieldCheck size={18} />
              <span>Master Admin Panel & Database Manager</span>
            </div>
            <h1 className="page-title">PetCare360 Admin Control Center</h1>
            <p className="page-subtitle">
              All data submitted across Dashboard, Vet Clinics, Pet Profiles, Health Records, Appointments, and Reminders flows directly here and syncs with MongoDB Atlas.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={refreshFromDatabase}
              disabled={isSyncing}
            >
              <RefreshCw size={15} className={isSyncing ? 'spin' : ''} />
              <span>{isSyncing ? 'Syncing...' : 'Sync DB'}</span>
            </button>

            <button
              className="btn btn-secondary btn-sm"
              onClick={handleExportJSON}
            >
              <Download size={15} />
              <span>Export JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live MongoDB Atlas Connection Banner */}
      <div
        className="card"
        style={{
          marginBottom: '1.75rem',
          padding: '1.25rem 1.5rem',
          background: dbStatus === 'mongodb' ? '#ecfdf5' : dbStatus === 'checking' ? '#eff6ff' : '#fffbeb',
          borderColor: dbStatus === 'mongodb' ? '#6ee7b7' : dbStatus === 'checking' ? '#93c5fd' : '#fcd34d'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: dbStatus === 'mongodb' ? '#10b981' : dbStatus === 'checking' ? '#3b82f6' : '#f59e0b',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Database size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '1.05rem', color: dbStatus === 'mongodb' ? '#065f46' : dbStatus === 'checking' ? '#1e40af' : '#92400e' }}>
                  {dbStatus === 'mongodb'
                    ? 'MongoDB Atlas Live Connected'
                    : dbStatus === 'checking'
                      ? 'Connecting to Render Backend & MongoDB Atlas...'
                      : 'LocalStorage Fallback Mode (MongoDB Atlas Not Connected Yet)'}
                </strong>
                <span className={`badge ${dbStatus === 'mongodb' ? 'badge-success' : dbStatus === 'checking' ? 'badge-info' : 'badge-warning'}`}>
                  {dbStatus === 'mongodb'
                    ? `DB: ${dbInfo.databaseName || 'petcare360'}`
                    : dbStatus === 'checking'
                      ? 'Waking Up Server (up to 45s)'
                      : 'Waiting for Backend / Atlas URI'}
                </span>
              </div>
              <div style={{ fontSize: '0.84rem', color: dbStatus === 'mongodb' ? '#047857' : dbStatus === 'checking' ? '#1d4ed8' : '#b45309', marginTop: '2px' }}>
                {dbStatus === 'mongodb'
                  ? `API Endpoint: ${dbInfo.apiUrl} • Total Synced Documents: ${stats.totalDocuments} • Last Synced: ${dbInfo.lastSyncedAt || 'Just now'}`
                  : dbStatus === 'checking'
                    ? `Calling ${dbInfo.apiUrl}/health — Free Render backend wakes up automatically in 30–50 seconds.`
                    : `${dbInfo.error || 'Backend unavailable'} • API: ${dbInfo.apiUrl}`}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                if (window.confirm('Reset / Re-seed all collections with default Indian PetCare360 records?')) {
                  await resetToSampleData();
                  alert('Database seeded successfully!');
                }
              }}
            >
              <Server size={14} />
              <span>{dbStatus === 'mongodb' ? 'Re-Seed MongoDB Atlas' : 'Reset Sample Data'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Admin Tabs Navigation */}
      <div className="tabs-nav" style={{ flexWrap: 'wrap', overflowX: 'visible', gap: '0.25rem' }}>
        {[
          { id: 'overview', label: 'Overview', icon: Sparkles, count: null },
          { id: 'appointments', label: 'Appointments', icon: CalendarCheck2, count: appointments.length },
          { id: 'pets', label: 'Pets', icon: PawPrint, count: pets.length },
          { id: 'clinics', label: 'Vet Clinics', icon: Building2, count: clinics.length },
          { id: 'records', label: 'Health Records', icon: FileText, count: healthRecords.length },
          { id: 'reminders', label: 'Reminders', icon: Bell, count: reminders.length },
          { id: 'resources', label: 'Care Guides', icon: BookOpen, count: careResources.length }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              style={{ padding: '0.65rem 0.9rem', fontSize: '0.88rem' }}
              onClick={() => {
                setActiveTab(tab.id);
                setSearchQuery('');
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className="nav-count-badge teal">{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* =========================================
          TAB 1: OVERVIEW (All Pages Data Summary)
      ========================================= */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* KPI Grid */}
          <div className="grid-4">
            <div className="stat-box">
              <div className="stat-icon" style={{ background: '#f0fdfa', color: '#0d9488' }}>
                <PawPrint size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{pets.length}</div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Registered Pets</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon" style={{ background: '#eff6ff', color: '#3b82f6' }}>
                <Building2 size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{clinics.length}</div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Partner Vet Clinics</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
                <CalendarCheck2 size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{appointments.length}</div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                  Bookings ({stats.confirmedApts} Active)
                </div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                <IndianRupee size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>₹{stats.estimatedRevenue.toLocaleString('en-IN')}</div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Est. Clinic Revenue</div>
              </div>
            </div>
          </div>

          {/* All Collections Status & Data Flow Map */}
          <div className="grid-2">
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Database size={18} color="var(--primary)" />
                <span>MongoDB Atlas Collections (All Pages Data)</span>
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {[
                  { name: 'pets', source: 'Pet Profiles Page & Quick Add Modal', count: pets.length, tab: 'pets' },
                  { name: 'clinics', source: 'Vet Clinic Directory Page', count: clinics.length, tab: 'clinics' },
                  { name: 'appointments', source: 'Appointments Scheduler & Clinic Slots', count: appointments.length, tab: 'appointments' },
                  { name: 'healthrecords', source: 'Pet Profiles → Clinical Exam Records', count: healthRecords.length, tab: 'records' },
                  { name: 'reminders', source: 'Appointments & Reminders + Auto Alerts', count: reminders.length, tab: 'reminders' },
                  { name: 'careresources', source: 'Dashboard → Care Guides & Articles', count: careResources.length, tab: 'resources' }
                ].map(col => (
                  <div
                    key={col.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 1rem',
                      background: 'var(--bg-main)',
                      borderRadius: '10px',
                      cursor: 'pointer'
                    }}
                    onClick={() => setActiveTab(col.tab)}
                  >
                    <div>
                      <strong style={{ fontFamily: 'monospace', color: 'var(--primary-hover)' }}>{col.name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{col.source}</div>
                    </div>
                    <span className="badge badge-teal">{col.count} docs</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Quick Admin Actions</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <button className="btn btn-primary" onClick={() => setIsAddClinicOpen(true)}>
                  <PlusCircle size={16} />
                  <span>Add Vet Clinic</span>
                </button>
                <button className="btn btn-outline" onClick={onOpenAddPetModal}>
                  <PawPrint size={16} />
                  <span>Add Pet Profile</span>
                </button>
                <button className="btn btn-secondary" onClick={() => onOpenAddRecordModal(pets[0]?.id)}>
                  <FileText size={16} />
                  <span>Log Health Record</span>
                </button>
                <button className="btn btn-secondary" onClick={onOpenBookingModal}>
                  <CalendarCheck2 size={16} />
                  <span>Book Appointment</span>
                </button>
                <button className="btn btn-secondary" style={{ gridColumn: '1 / -1' }} onClick={() => setIsAddResourceOpen(true)}>
                  <BookOpen size={16} />
                  <span>Publish Care Guide Article on Dashboard</span>
                </button>
              </div>

              <h4 style={{ fontSize: '0.95rem', marginBottom: '0.6rem' }}>Registered Species Breakdown</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {Object.entries(stats.speciesBreakdown).map(([species, count]) => (
                  <span key={species} className="badge badge-info">
                    {species}: {count}
                  </span>
                ))}
              </div>

              <div style={{ marginTop: '1.25rem', padding: '0.85rem', background: 'var(--bg-main)', borderRadius: '10px', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                <strong>Appointment Breakdown:</strong> {stats.confirmedApts} Confirmed • {stats.completedApts} Completed • {stats.cancelledApts} Cancelled • {stats.pendingReminders} Pending Reminders
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          TAB 2: MANAGE APPOINTMENTS
      ========================================= */}
      {activeTab === 'appointments' && (
        <div className="card">
          <div className="admin-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by booking ref, pet, clinic, or service..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              value={aptStatusFilter}
              onChange={(e) => setAptStatusFilter(e.target.value)}
            >
              <option value="All">Status: All</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <button className="btn btn-primary btn-sm" onClick={onOpenBookingModal}>
              <PlusCircle size={15} />
              <span>New Booking</span>
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Booking Ref</th>
                  <th>Pet</th>
                  <th>Clinic & Doctor</th>
                  <th>Service</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th>Admin Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map(apt => (
                  <tr key={apt.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{apt.bookingRef}</td>
                    <td><strong>{apt.petName}</strong></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{apt.clinicName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{apt.veterinarian}</div>
                    </td>
                    <td>{apt.service}</td>
                    <td>
                      <div>{apt.date}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{apt.time}</div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          apt.status === 'Confirmed'
                            ? 'badge-teal'
                            : apt.status === 'Completed'
                              ? 'badge-success'
                              : 'badge-danger'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {apt.status !== 'Completed' && (
                          <button
                            className="btn btn-secondary btn-sm"
                            title="Mark Completed"
                            onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                          >
                            <CheckCircle2 size={14} color="#10b981" />
                          </button>
                        )}
                        {apt.status !== 'Confirmed' && (
                          <button
                            className="btn btn-secondary btn-sm"
                            title="Mark Confirmed"
                            onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                          >
                            <Clock size={14} color="#0d9488" />
                          </button>
                        )}
                        {apt.status !== 'Cancelled' && (
                          <button
                            className="btn btn-secondary btn-sm"
                            title="Cancel Booking"
                            onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                          >
                            <XCircle size={14} color="#f59e0b" />
                          </button>
                        )}
                        <button
                          className="btn btn-danger btn-sm"
                          title="Delete from Database"
                          onClick={() => {
                            if (window.confirm(`Delete booking ${apt.bookingRef}?`)) {
                              deleteAppointment(apt.id);
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredAppointments.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No appointments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================
          TAB 3: MANAGE PETS
      ========================================= */}
      {activeTab === 'pets' && (
        <div className="card">
          <div className="admin-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search pets by name, species, or breed..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-sm" onClick={onOpenAddPetModal}>
              <PlusCircle size={15} />
              <span>Add Pet Profile</span>
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Pet</th>
                  <th>Species & Breed</th>
                  <th>Age / Weight</th>
                  <th>Microchip</th>
                  <th>Primary Vet</th>
                  <th>Vaccines</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPets.map(pet => (
                  <tr key={pet.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <img
                          src={pet.avatar}
                          alt={pet.name}
                          style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <strong>{pet.name}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pet.gender}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-teal" style={{ marginRight: '0.35rem' }}>{pet.species}</span>
                      <span>{pet.breed}</span>
                    </td>
                    <td>{pet.age} yrs • {pet.weight}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{pet.microchipId}</td>
                    <td style={{ fontSize: '0.85rem' }}>{pet.primaryVet}</td>
                    <td>
                      <span className="badge badge-info">{(pet.vaccinations || []).length} logged</span>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (window.confirm(`Delete pet profile "${pet.name}" from database?`)) {
                            deletePet(pet.id);
                          }
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================
          TAB 4: MANAGE VET CLINICS
      ========================================= */}
      {activeTab === 'clinics' && (
        <div className="card">
          <div className="admin-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search clinics by name, city, or doctor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-sm" onClick={() => setIsAddClinicOpen(true)}>
              <PlusCircle size={15} />
              <span>Add Vet Clinic</span>
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Clinic Name</th>
                  <th>City / Location</th>
                  <th>Lead Clinician</th>
                  <th>Fee (INR)</th>
                  <th>Specialties</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredClinics.map(clinic => (
                  <tr key={clinic.id}>
                    <td>
                      <strong>{clinic.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{clinic.phone}</div>
                    </td>
                    <td>{clinic.city}</td>
                    <td>{clinic.leadDoctor}</td>
                    <td><strong style={{ color: 'var(--primary)' }}>₹{clinic.consultationFee}</strong></td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                        {(clinic.specialties || []).slice(0, 3).map(s => (
                          <span key={s} className="badge badge-info" style={{ fontSize: '0.7rem' }}>{s}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (window.confirm(`Remove "${clinic.name}" from directory?`)) {
                            deleteClinic(clinic.id);
                          }
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================
          TAB 5: MANAGE HEALTH RECORDS
      ========================================= */}
      {activeTab === 'records' && (
        <div className="card">
          <div className="admin-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search health records by pet, category, or clinic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-sm" onClick={() => onOpenAddRecordModal(pets[0]?.id)}>
              <PlusCircle size={15} />
              <span>Add Health Record</span>
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Pet</th>
                  <th>Category</th>
                  <th>Clinic & Doctor</th>
                  <th>Vitals</th>
                  <th>Clinical Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map(rec => (
                  <tr key={rec.id}>
                    <td>{rec.date}</td>
                    <td><strong>{rec.petName}</strong></td>
                    <td><span className="badge badge-teal">{rec.category}</span></td>
                    <td>
                      <div>{rec.clinic}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{rec.veterinarian}</div>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {rec.vitalStats?.weight} • {rec.vitalStats?.temperature}
                    </td>
                    <td style={{ maxWidth: '260px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {rec.diagnosisNotes}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (window.confirm('Delete this clinical health record?')) {
                            deleteHealthRecord(rec.id);
                          }
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================
          TAB 6: MANAGE CARE REMINDERS
      ========================================= */}
      {activeTab === 'reminders' && (
        <div className="card">
          <div className="admin-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search reminders by title, pet, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Pet</th>
                  <th>Reminder Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReminders.map(rem => (
                  <tr key={rem.id}>
                    <td>
                      <span className={`badge ${rem.completed ? 'badge-success' : 'badge-warning'}`}>
                        {rem.completed ? 'Done' : 'Pending'}
                      </span>
                    </td>
                    <td><strong>{rem.petName}</strong></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{rem.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{rem.description}</div>
                    </td>
                    <td><span className="badge badge-info">{rem.category}</span></td>
                    <td>
                      <span className={`badge ${rem.priority === 'High' ? 'badge-danger' : 'badge-teal'}`}>
                        {rem.priority}
                      </span>
                    </td>
                    <td>{rem.dueDate}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => toggleReminder(rem.id)}
                          title="Toggle Done / Pending"
                        >
                          <CheckCircle2 size={14} color={rem.completed ? '#94a3b8' : '#10b981'} />
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            if (window.confirm(`Delete reminder "${rem.title}"?`)) {
                              deleteReminder(rem.id);
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================
          TAB 7: MANAGE CARE RESOURCES
      ========================================= */}
      {activeTab === 'resources' && (
        <div className="card">
          <div className="admin-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search care guides by title, category, or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-sm" onClick={() => setIsAddResourceOpen(true)}>
              <PlusCircle size={15} />
              <span>Publish New Guide</span>
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Article Title</th>
                  <th>Category</th>
                  <th>Author</th>
                  <th>Read Time</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredResources.map(res => (
                  <tr key={res.id}>
                    <td>
                      <strong>{res.title}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{res.summary}</div>
                    </td>
                    <td><span className="badge badge-teal">{res.category}</span></td>
                    <td>{res.author}</td>
                    <td>{res.readTime}</td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (window.confirm(`Delete care guide "${res.title}"?`)) {
                            deleteCareResource(res.id);
                          }
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW VET CLINIC */}
      <Modal
        isOpen={isAddClinicOpen}
        onClose={() => setIsAddClinicOpen(false)}
        title="Add New Veterinary Clinic (MongoDB Atlas)"
        maxWidth="640px"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsAddClinicOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAddClinicSubmit}>
              <Building2 size={16} />
              <span>Save Clinic</span>
            </button>
          </>
        }
      >
        <form onSubmit={handleAddClinicSubmit}>
          <div className="form-group">
            <label className="form-label">Clinic Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Bharat Veterinary Care & Surgery Hospital"
              value={clinicForm.name}
              onChange={(e) => setClinicForm({ ...clinicForm, name: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">City / Area *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Koramangala, Bengaluru"
                value={clinicForm.city}
                onChange={(e) => setClinicForm({ ...clinicForm, city: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Consultation Fee (₹ INR) *</label>
              <input
                type="number"
                className="form-input"
                value={clinicForm.consultationFee}
                onChange={(e) => setClinicForm({ ...clinicForm, consultationFee: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Address *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Street, Landmark, City"
              value={clinicForm.address}
              onChange={(e) => setClinicForm({ ...clinicForm, address: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Lead Veterinarian *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Dr. Meera Joshi, MVSc"
                value={clinicForm.leadDoctor}
                onChange={(e) => setClinicForm({ ...clinicForm, leadDoctor: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="form-input"
                value={clinicForm.phone}
                onChange={(e) => setClinicForm({ ...clinicForm, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Specialties (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              value={clinicForm.specialties}
              onChange={(e) => setClinicForm({ ...clinicForm, specialties: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* MODAL: ADD CARE RESOURCE ARTICLE */}
      <Modal
        isOpen={isAddResourceOpen}
        onClose={() => setIsAddResourceOpen(false)}
        title="Publish Care Guide Article"
        maxWidth="640px"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsAddResourceOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAddResourceSubmit}>
              <BookOpen size={16} />
              <span>Publish Article</span>
            </button>
          </>
        }
      >
        <form onSubmit={handleAddResourceSubmit}>
          <div className="form-group">
            <label className="form-label">Article Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Monsoon Paw & Coat Protection Guide for Indian Dogs"
              value={resourceForm.title}
              onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={resourceForm.category}
                onChange={(e) => setResourceForm({ ...resourceForm, category: e.target.value })}
              >
                <option value="Preventive Health">Preventive Health</option>
                <option value="Emergency & Safety">Emergency & Safety</option>
                <option value="Dental Care">Dental Care</option>
                <option value="Routine & Fitness">Routine & Fitness</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Author</label>
              <input
                type="text"
                className="form-input"
                value={resourceForm.author}
                onChange={(e) => setResourceForm({ ...resourceForm, author: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Short Summary *</label>
            <input
              type="text"
              className="form-input"
              value={resourceForm.summary}
              onChange={(e) => setResourceForm({ ...resourceForm, summary: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Full Article Content *</label>
            <textarea
              className="form-textarea"
              value={resourceForm.content}
              onChange={(e) => setResourceForm({ ...resourceForm, content: e.target.value })}
              required
            />
          </div>
        </form>
      </Modal>
      </div>
    </div>
  );
};
