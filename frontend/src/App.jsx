import { useState, useEffect, useCallback } from 'react';

const API_URL = '/activities';

const CATEGORIES = ['Work', 'Study', 'Exercise', 'Personal', 'Other'];
const STATUSES = ['Pending', 'In Progress', 'Completed'];

const CATEGORY_EMOJI = {
    Work: '💼',
    Study: '📚',
    Exercise: '🏃',
    Personal: '🎯',
    Other: '📌',
};

const STATUS_EMOJI = {
    Pending: '⏳',
    'In Progress': '🔄',
    Completed: '✅',
};

// ==================== TOAST ====================
function ToastContainer({ toasts }) {
    return (
        <div className="toast-container">
            {toasts.map((t) => (
                <div key={t.id} className={`toast toast--${t.type}`}>
                    <span>{t.type === 'success' ? '✓' : '✕'}</span>
                    <span>{t.message}</span>
                </div>
            ))}
        </div>
    );
}

// ==================== DIALOG ====================
function ActivityDialog({ activity, onSave, onClose }) {
    const [form, setForm] = useState({
        title: activity?.title || '',
        description: activity?.description || '',
        category: activity?.category || 'Other',
        status: activity?.status || 'Pending',
    });

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.title.trim()) return;
        onSave(form);
    };

    return (
        <div className="overlay" onClick={onClose}>
            <div className="dialog" onClick={(e) => e.stopPropagation()}>
                <h2 className="dialog__title">
                    {activity ? '✏️ Edit Aktivitas' : '➕ Tambah Aktivitas Baru'}
                </h2>
                <form onSubmit={handleSubmit}>
                    <div className="dialog__field">
                        <label className="dialog__label">Judul Aktivitas</label>
                        <input
                            className="input"
                            type="text"
                            placeholder="Contoh: Belajar Docker..."
                            value={form.title}
                            onChange={(e) => handleChange('title', e.target.value)}
                            autoFocus
                            required
                        />
                    </div>
                    <div className="dialog__field">
                        <label className="dialog__label">Deskripsi (opsional)</label>
                        <textarea
                            className="textarea"
                            placeholder="Tambahkan detail aktivitas..."
                            value={form.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                        />
                    </div>
                    <div className="dialog__row">
                        <div className="dialog__field">
                            <label className="dialog__label">Kategori</label>
                            <select
                                className="select"
                                style={{ width: '100%' }}
                                value={form.category}
                                onChange={(e) => handleChange('category', e.target.value)}
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c}>
                                        {CATEGORY_EMOJI[c]} {c}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="dialog__field">
                            <label className="dialog__label">Status</label>
                            <select
                                className="select"
                                style={{ width: '100%' }}
                                value={form.status}
                                onChange={(e) => handleChange('status', e.target.value)}
                            >
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                        {STATUS_EMOJI[s]} {s}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="dialog__actions">
                        <button type="button" className="btn btn--secondary" onClick={onClose}>
                            Batal
                        </button>
                        <button type="submit" className="btn btn--primary" disabled={!form.title.trim()}>
                            {activity ? 'Simpan Perubahan' : 'Tambah Aktivitas'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ==================== ACTIVITY CARD ====================
function ActivityCard({ activity, onEdit, onDelete, onToggle }) {
    const isCompleted = activity.status === 'Completed';
    const statusClass = {
        Pending: 'badge--pending',
        'In Progress': 'badge--progress',
        Completed: 'badge--completed',
    }[activity.status];
    const catClass = `badge--${activity.category.toLowerCase()}`;

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className={`activity-card ${isCompleted ? 'activity-card--completed' : ''}`}>
            <button
                className={`activity-card__checkbox ${isCompleted ? 'activity-card__checkbox--checked' : ''}`}
                onClick={() => onToggle(activity)}
                title={isCompleted ? 'Tandai belum selesai' : 'Tandai selesai'}
            />
            <div className="activity-card__body">
                <div className="activity-card__header">
                    <span className="activity-card__title">{activity.title}</span>
                </div>
                {activity.description && (
                    <p className="activity-card__desc">{activity.description}</p>
                )}
                <div className="activity-card__meta">
                    <span className={`badge ${catClass}`}>
                        {CATEGORY_EMOJI[activity.category]} {activity.category}
                    </span>
                    <span className={`badge ${statusClass}`}>
                        {STATUS_EMOJI[activity.status]} {activity.status}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'hsl(var(--muted-foreground))' }}>
                        {formatDate(activity.created_at)}
                    </span>
                </div>
            </div>
            <div className="activity-card__actions">
                <button className="btn btn--ghost btn--icon" onClick={() => onEdit(activity)} title="Edit">
                    ✏️
                </button>
                <button className="btn btn--ghost btn--icon" onClick={() => onDelete(activity.id)} title="Hapus">
                    🗑️
                </button>
            </div>
        </div>
    );
}

// ==================== MAIN APP ====================
export default function App() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showDialog, setShowDialog] = useState(false);
    const [editingActivity, setEditingActivity] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [toasts, setToasts] = useState([]);

    // Toast helper
    const addToast = useCallback((message, type = 'success') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    }, []);

    // Fetch activities
    const fetchActivities = useCallback(async () => {
        try {
            const res = await fetch(API_URL);
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            setActivities(data);
        } catch (err) {
            console.error('Fetch error:', err);
            addToast('Gagal memuat data aktivitas', 'error');
        } finally {
            setLoading(false);
        }
    }, [addToast]);

    useEffect(() => {
        fetchActivities();
    }, [fetchActivities]);

    // Create / Update
    const handleSave = async (formData) => {
        try {
            if (editingActivity) {
                const res = await fetch(`${API_URL}/${editingActivity.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData),
                });
                if (!res.ok) throw new Error('Failed to update');
                addToast('Aktivitas berhasil diperbarui');
            } else {
                const res = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData),
                });
                if (!res.ok) throw new Error('Failed to create');
                addToast('Aktivitas baru ditambahkan');
            }
            setShowDialog(false);
            setEditingActivity(null);
            fetchActivities();
        } catch (err) {
            addToast('Terjadi kesalahan', 'error');
        }
    };

    // Delete
    const handleDelete = async (id) => {
        if (!window.confirm('Yakin ingin menghapus aktivitas ini?')) return;
        try {
            const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            addToast('Aktivitas berhasil dihapus');
            fetchActivities();
        } catch (err) {
            addToast('Gagal menghapus aktivitas', 'error');
        }
    };

    // Toggle Complete
    const handleToggle = async (activity) => {
        const newStatus = activity.status === 'Completed' ? 'Pending' : 'Completed';
        try {
            const res = await fetch(`${API_URL}/${activity.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...activity, status: newStatus }),
            });
            if (!res.ok) throw new Error('Failed to toggle');
            addToast(
                newStatus === 'Completed' ? 'Aktivitas selesai! 🎉' : 'Aktivitas dikembalikan'
            );
            fetchActivities();
        } catch (err) {
            addToast('Gagal mengubah status', 'error');
        }
    };

    // Edit handler
    const handleEdit = (activity) => {
        setEditingActivity(activity);
        setShowDialog(true);
    };

    // Open new
    const handleNew = () => {
        setEditingActivity(null);
        setShowDialog(true);
    };

    // Filter & search
    const filtered = activities.filter((a) => {
        const matchSearch =
            a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (a.description && a.description.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchCategory = filterCategory === 'All' || a.category === filterCategory;
        const matchStatus = filterStatus === 'All' || a.status === filterStatus;
        return matchSearch && matchCategory && matchStatus;
    });

    // Stats
    const stats = {
        total: activities.length,
        pending: activities.filter((a) => a.status === 'Pending').length,
        progress: activities.filter((a) => a.status === 'In Progress').length,
        completed: activities.filter((a) => a.status === 'Completed').length,
    };

    return (
        <div className="app">
            {/* Header */}
            <header className="header">
                <div className="header__icon">📋</div>
                <h1 className="header__title">Daily Activity</h1>
                <p className="header__subtitle">Kelola aktivitas harianmu dengan mudah</p>
                <div className="header__badge">
                    🐳 Powered by Docker &bull; Express &bull; React &bull; MySQL
                </div>
            </header>

            {/* Stats */}
            <div className="stats">
                <div className="stat-card">
                    <div className="stat-card__value stat-card__value--total">{stats.total}</div>
                    <div className="stat-card__label">Total</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card__value stat-card__value--pending">{stats.pending}</div>
                    <div className="stat-card__label">Pending</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card__value stat-card__value--progress">{stats.progress}</div>
                    <div className="stat-card__label">In Progress</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card__value stat-card__value--completed">{stats.completed}</div>
                    <div className="stat-card__label">Completed</div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="toolbar">
                <div className="toolbar__search">
                    <input
                        className="input"
                        type="text"
                        placeholder="🔍 Cari aktivitas..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <select
                    className="select"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                >
                    <option value="All">📂 Semua Kategori</option>
                    {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                            {CATEGORY_EMOJI[c]} {c}
                        </option>
                    ))}
                </select>
                <select
                    className="select"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option value="All">📊 Semua Status</option>
                    {STATUSES.map((s) => (
                        <option key={s} value={s}>
                            {STATUS_EMOJI[s]} {s}
                        </option>
                    ))}
                </select>
                <button className="btn btn--primary" onClick={handleNew}>
                    ➕ Tambah
                </button>
            </div>

            {/* Activity List */}
            {loading ? (
                <div className="loading">
                    <div className="spinner" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="empty">
                    <div className="empty__icon">📭</div>
                    <div className="empty__text">Tidak ada aktivitas</div>
                    <div className="empty__sub">
                        {searchQuery || filterCategory !== 'All' || filterStatus !== 'All'
                            ? 'Coba ubah filter atau kata kunci pencarian'
                            : 'Klik "Tambah" untuk menambahkan aktivitas baru'}
                    </div>
                </div>
            ) : (
                <div className="activity-list">
                    {filtered.map((activity) => (
                        <ActivityCard
                            key={activity.id}
                            activity={activity}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onToggle={handleToggle}
                        />
                    ))}
                </div>
            )}

            {/* Dialog */}
            {showDialog && (
                <ActivityDialog
                    activity={editingActivity}
                    onSave={handleSave}
                    onClose={() => {
                        setShowDialog(false);
                        setEditingActivity(null);
                    }}
                />
            )}

            {/* Toasts */}
            <ToastContainer toasts={toasts} />
        </div>
    );
}
