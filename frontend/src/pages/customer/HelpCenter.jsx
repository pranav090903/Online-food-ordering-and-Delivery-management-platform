import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LifeBuoy, CheckCircle, AlertCircle, Plus, X } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-toastify';

const HelpCenter = () => {
    const [complaints, setComplaints] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({ order_id: '', issue: '' });
    const prevStatusesRef = useRef(new Map());
    const hasInitializedRef = useRef(false);

    useEffect(() => {
        fetchComplaints();
        fetchOrders();
        const interval = setInterval(fetchComplaints, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders/my');
            setOrders(response.data.data || []);
        } catch (err) {
            console.error('Failed to fetch orders:', err);
        }
    };

    const fetchComplaints = async () => {
        try {
            const response = await api.get('/complaints/my');
            setComplaints(response.data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitComplaint = async (e) => {
        e.preventDefault();
        
        if (!formData.order_id || !formData.issue.trim()) {
            toast.error('Please select an order and describe the issue');
            return;
        }

        setSubmitting(true);
        try {
            const response = await api.post('/complaints/', {
                order_id: parseInt(formData.order_id),
                issue: formData.issue.trim()
            });
            
            if (response.data.success) {
                toast.success('Support ticket created successfully!');
                setFormData({ order_id: '', issue: '' });
                setShowForm(false);
                fetchComplaints();
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Failed to create support ticket');
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        if (!complaints.length) return;

        if (!hasInitializedRef.current) {
            const initialMap = new Map();
            complaints.forEach((complaint) => initialMap.set(complaint.id, complaint.status));
            prevStatusesRef.current = initialMap;
            hasInitializedRef.current = true;
            return;
        }

        const nextMap = new Map(prevStatusesRef.current);
        complaints.forEach((complaint) => {
            const prevStatus = nextMap.get(complaint.id);
            if (prevStatus && prevStatus !== complaint.status && complaint.status === 'resolved') {
                const note = complaint.resolution_notes ? `: ${complaint.resolution_notes}` : '';
                toast.success(`Complaint #${complaint.id} resolved${note}`);
            }
            nextMap.set(complaint.id, complaint.status);
        });
        prevStatusesRef.current = nextMap;
    }, [complaints]);

    if (loading) return (
        <div className="container py-20 flex justify-center">
            <div className="animate-pulse p-4 bg-primary/10 rounded-full"><LifeBuoy className="text-primary" size={32} title="Loading support tickets" /></div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto px-4 py-12">
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-3 rounded-2xl">
                        <LifeBuoy className="text-primary" size={24} title="Help Center" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold text-secondary">Help Center</h1>
                        <p className="text-text-muted font-bold text-sm">Your support tickets and resolutions</p>
                    </div>
                </div>
                {orders.length > 0 && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowForm(true)}
                        className="bg-primary text-white py-3 px-6 rounded-[20px] flex items-center gap-2 font-bold hover:bg-orange-600 transition-all shadow-lg"
                        title="Raise a ticket"
                    >
                        <Plus size={20} title="Raise a ticket" />
                        Raise Ticket
                    </motion.button>
                )}
            </div>

            {complaints.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-white rounded-[40px] shadow-2xl shadow-gray-200/50 border border-gray-100">
                    <div className="bg-orange-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border border-orange-100">
                        <AlertCircle size={34} className="text-primary opacity-60" title="No tickets" />
                    </div>
                    <p className="text-xl font-bold text-secondary">No support tickets yet</p>
                    <p className="text-sm text-text-muted mt-2 max-w-xs mx-auto">Open a ticket from your orders when you need help.</p>
                </motion.div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {complaints.map((complaint) => (
                        <motion.div
                            key={complaint.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-[28px] p-6 shadow-xl shadow-gray-100/40 border border-gray-100"
                        >
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="text-sm font-extrabold text-primary uppercase tracking-widest">Ticket #{complaint.id}</span>
                                        <span className="text-xs font-bold text-text-muted">Order #{complaint.order_id}</span>
                                    </div>
                                    <p className="text-secondary font-bold">{complaint.issue}</p>
                                </div>
                                <span
                                    className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${complaint.status === 'resolved'
                                            ? 'bg-green-50 text-green-600 border-green-100'
                                            : 'bg-orange-50 text-orange-600 border-orange-100 animate-pulse'
                                        }`}
                                >
                                    {complaint.status}
                                </span>
                            </div>

                            {complaint.resolution_notes && (
                                <div className="mt-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                    <div className="flex items-center gap-2 text-xs font-extrabold text-text-muted uppercase tracking-widest mb-2">
                                        <CheckCircle size={14} className="text-green-500" title="Resolution notes" />
                                        Resolution
                                    </div>
                                    <p className="text-sm font-bold text-secondary">{complaint.resolution_notes}</p>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Raise Ticket Modal */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setShowForm(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-[32px] p-8 w-full max-w-xl shadow-2xl border border-gray-100"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-extrabold text-secondary">Raise A Support Ticket</h2>
                                <button
                                    onClick={() => setShowForm(false)}
                                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                                    title="Close"
                                >
                                    <X size={24} className="text-gray-400" title="Close" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmitComplaint} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-secondary mb-2">Select Order *</label>
                                    <select
                                        value={formData.order_id}
                                        onChange={(e) => setFormData({ ...formData, order_id: e.target.value })}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-secondary font-bold focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-all"
                                        required
                                    >
                                        <option value="">Choose an order...</option>
                                        {orders.map((order) => (
                                            <option key={order.id} value={order.id}>
                                                Order #{order.id} - {order.restaurant_name} ({new Date(order.created_at).toLocaleDateString()})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-secondary mb-2">Describe Your Issue *</label>
                                    <textarea
                                        value={formData.issue}
                                        onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                                        placeholder="Tell us what went wrong with your order..."
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-secondary font-bold focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-all resize-none"
                                        rows={5}
                                        required
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="flex-1 py-3 px-4 rounded-2xl border border-gray-200 text-secondary font-bold hover:bg-gray-50 transition-all"
                                        title="Cancel"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex-1 py-3 px-4 rounded-2xl bg-primary text-white font-bold hover:bg-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        title="Submit ticket"
                                    >
                                        {submitting ? 'Submitting...' : 'Submit Ticket'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default HelpCenter;
