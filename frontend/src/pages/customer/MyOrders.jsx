import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Package, Truck, CheckCircle, Clock, ArrowRight, MapPin, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const StatusTimeline = ({ status }) => {
    const stages = [
        { key: 'placed', label: 'Ordered', icon: Clock, desc: 'Waiting for restaurant' },
        { key: 'accepted', label: 'Accepted', icon: Package, desc: 'Restaurant confirmed' },
        { key: 'preparing', label: 'Kitchen', icon: Package, desc: 'Chief is cooking' },
        { key: 'out_for_delivery', label: 'Transit', icon: Truck, desc: 'Partner en route' },
        { key: 'delivered', label: 'Arrived', icon: CheckCircle, desc: 'Enjoy your meal!' }
    ];

    const currentIdx = stages.findIndex(s => s.key === status);

    return (
        <div className="relative py-10 px-4">
            <div className="flex justify-between items-start w-full relative">
                <div className="absolute top-6 left-0 w-full h-1 bg-gray-100 -z-0" />
                <div
                    className="absolute top-6 left-0 h-1 bg-gradient-to-r from-primary to-orange-400 -z-0 transition-all duration-1000 ease-out"
                    style={{ width: `${(currentIdx / (stages.length - 1)) * 100}%` }}
                />

                {stages.map((stage, idx) => {
                    const Icon = stage.icon;
                    const isCompleted = idx <= currentIdx;
                    const isActive = idx === currentIdx;

                    return (
                        <div key={stage.key} className="flex flex-col items-center flex-1 relative z-10">
                            <motion.div
                                animate={isActive ? { scale: [1, 1.2, 1], ring: [0, 10, 0] } : {}}
                                className={`p-4 rounded-3xl transition-all duration-500 shadow-xl ${isActive ? 'bg-primary text-white shadow-primary/30' :
                                        isCompleted ? 'bg-orange-100 text-primary' : 'bg-white text-gray-300 border border-gray-100'
                                    }`}
                            >
                                <Icon size={20} title={stage.label} />
                            </motion.div>
                            <div className="text-center mt-4">
                                <span className={`block text-[10px] font-extrabold uppercase tracking-widest ${isActive ? 'text-primary' : 'text-gray-400'}`}>
                                    {stage.label}
                                </span>
                                {isActive && (
                                    <motion.span
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="block text-[8px] font-bold text-gray-500 mt-1 max-w-[80px] mx-auto leading-tight"
                                    >
                                        {stage.desc}
                                    </motion.span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const MyOrders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('ongoing');
    const [detailOrder, setDetailOrder] = useState(null);
    const [complaintOrderId, setComplaintOrderId] = useState(null);
    const [complaintIssue, setComplaintIssue] = useState('');
    const [submittingComplaint, setSubmittingComplaint] = useState(false);
    const [complaints, setComplaints] = useState([]);
    const prevStatusesRef = useRef(new Map());
    const hasInitializedRef = useRef(false);
    const prevComplaintStatusesRef = useRef(new Map());
    const hasComplaintInitRef = useRef(false);

    useEffect(() => {
        fetchOrders();
        fetchComplaints();
        const interval = setInterval(() => {
            fetchOrders();
            fetchComplaints();
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders/my');
            setOrders(response.data.data.sort((a, b) => b.id - a.id));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchComplaints = async () => {
        try {
            const response = await api.get('/complaints/my');
            setComplaints(response.data.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const getStatusLabel = (status) => {
        const map = {
            placed: 'Ordered',
            accepted: 'Accepted',
            preparing: 'Kitchen',
            out_for_delivery: 'In Transit',
            delivered: 'Arrived',
            cancelled: 'Cancelled'
        };
        return map[status] || status;
    };

    useEffect(() => {
        if (!orders.length) return;

        if (!hasInitializedRef.current) {
            const initialMap = new Map();
            orders.forEach((order) => initialMap.set(order.id, order.status));
            prevStatusesRef.current = initialMap;
            hasInitializedRef.current = true;
            return;
        }

        const nextMap = new Map(prevStatusesRef.current);
        orders.forEach((order) => {
            const prevStatus = nextMap.get(order.id);
            if (prevStatus && prevStatus !== order.status) {
                toast.info(`Order #${order.id} moved to ${getStatusLabel(order.status)}`);
            }
            nextMap.set(order.id, order.status);
        });
        prevStatusesRef.current = nextMap;
    }, [orders]);

    useEffect(() => {
        if (!complaints.length) return;

        if (!hasComplaintInitRef.current) {
            const initialMap = new Map();
            complaints.forEach((complaint) => initialMap.set(complaint.id, complaint.status));
            prevComplaintStatusesRef.current = initialMap;
            hasComplaintInitRef.current = true;
            return;
        }

        const nextMap = new Map(prevComplaintStatusesRef.current);
        complaints.forEach((complaint) => {
            const prevStatus = nextMap.get(complaint.id);
            if (prevStatus && prevStatus !== complaint.status && complaint.status === 'resolved') {
                const note = complaint.resolution_notes ? `: ${complaint.resolution_notes}` : '';
                toast.success(`Complaint #${complaint.id} resolved${note}`);
            }
            nextMap.set(complaint.id, complaint.status);
        });
        prevComplaintStatusesRef.current = nextMap;
    }, [complaints]);

    const openDetails = async (orderId) => {
        try {
            const response = await api.get(`/orders/${orderId}`);
            setDetailOrder(response.data.data);
        } catch (err) {
            toast.error('Failed to load order details');
        }
    };

    const submitComplaint = async () => {
        if (!complaintIssue || !complaintOrderId) return;
        try {
            setSubmittingComplaint(true);
            await api.post('/complaints/', {
                order_id: complaintOrderId,
                issue: complaintIssue
            });
            setComplaintIssue('');
            setComplaintOrderId(null);
            toast.success('Complaint submitted successfully');
        } catch (err) {
            toast.error('Failed to submit complaint');
        } finally {
            setSubmittingComplaint(false);
        }
    };

    const getFilteredOrders = () => {
        if (activeTab === 'ongoing') {
            return orders.filter(order => !['delivered', 'cancelled'].includes(order.status));
        } else {
            return orders.filter(order => ['delivered', 'cancelled'].includes(order.status));
        }
    };

    if (loading) return (
        <div className="container py-20 flex justify-center">
            <div className="animate-bounce p-4 bg-primary/10 rounded-full"><Package className="text-primary" size={32} /></div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto px-4 py-12">
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-secondary tracking-tight">Track Your Cravings</h1>
                    <p className="text-text-muted font-bold mt-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        Live Order Updates
                    </p>
                </div>
                <div className="flex gap-2 bg-gray-100 p-2 rounded-[24px] border border-gray-200 shadow-inner">
                    <button 
                        onClick={() => setActiveTab('ongoing')}
                        className={`px-6 py-2 rounded-[20px] text-sm font-bold transition-all ${activeTab === 'ongoing' ? 'bg-white text-secondary shadow-sm' : 'text-gray-500 hover:text-secondary'}`}
                        title="Ongoing orders"
                    >
                        Ongoing
                    </button>
                    <button 
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2 rounded-[20px] text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-white text-secondary shadow-sm' : 'text-gray-500 hover:text-secondary'}`}
                        title="Order history"
                    >
                        History
                    </button>
                </div>
                <button
                    onClick={() => navigate('/customer/help')}
                    className="px-5 py-2.5 bg-secondary text-white text-sm font-bold rounded-2xl shadow-lg shadow-secondary/20 hover:bg-primary transition-colors"
                    title="Help Center"
                >
                    Help Center
                </button>
            </div>

            <AnimatePresence>
                {getFilteredOrders().length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 bg-white rounded-[40px] shadow-2xl shadow-gray-200/50 border border-gray-100">
                        <div className="bg-orange-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-orange-100">
                            <Search size={40} className="text-primary opacity-30" title="Search" />
                        </div>
                        <p className="text-xl font-bold text-secondary">
                            {activeTab === 'ongoing' ? 'No active orders' : 'No order history'}
                        </p>
                        <p className="text-sm text-text-muted mt-2 max-w-xs mx-auto">
                            {activeTab === 'ongoing' ? 'Hungry? Your next favorite meal is just a few clicks away.' : 'Your completed orders will appear here.'}
                        </p>
                        {activeTab === 'ongoing' && (
                            <button onClick={() => window.location.href = '/customer'} className="btn-premium bg-primary text-white mt-8 py-3 px-10">Start Ordering</button>
                        )}
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 gap-8">
                        {getFilteredOrders().map((order, i) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-white rounded-[40px] p-8 md:p-12 shadow-2xl shadow-gray-200/40 relative border border-gray-50 group overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-12 opacity-5 -translate-y-6 translate-x-6 group-hover:scale-110 transition-transform duration-700">
                                    <Package size={120} title="Order" />
                                </div>

                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-sm font-extrabold text-primary tracking-widest uppercase">Order Confirmed</span>
                                            <span className="w-1.5 h-1.5 rounded-full bg-primary/30"></span>
                                            <span className="text-xs font-bold text-text-muted">ID: #{order.id}</span>
                                        </div>
                                        <h3 className="text-2xl font-extrabold text-secondary">Fresh Gourmet Kitchen</h3>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-4xl font-extrabold text-secondary tracking-tighter">₹{order.final_amount}</span>
                                        <p className="text-[10px] font-extrabold text-primary tracking-widest uppercase mt-1">Paid via Card</p>
                                    </div>
                                </div>

                                <StatusTimeline status={order.status} />

                                <div className="mt-10 pt-10 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100">
                                            <MapPin size={24} className="text-primary" title="Delivery location" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Delivery to</p>
                                            <p className="text-sm font-bold text-secondary">Sector 62, Office B12</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 w-full sm:w-auto">
                                        <button
                                            onClick={() => openDetails(order.id)}
                                            className="flex-1 sm:flex-none py-4 px-8 rounded-2xl border border-gray-200 font-bold text-sm text-secondary hover:bg-gray-50 transition-colors"
                                        >
                                            Full Details
                                        </button>
                                        <button
                                            onClick={() => setComplaintOrderId(order.id)}
                                            className="flex-1 sm:flex-none py-4 px-8 rounded-2xl bg-secondary text-white font-bold text-sm shadow-xl shadow-secondary/20 hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                                        >
                                            Help Center <ArrowRight size={18} title="Open Help Center" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </AnimatePresence>

            {detailOrder && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[32px] p-8 max-w-lg w-full shadow-2xl border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-extrabold text-secondary">Order #{detailOrder.id}</h3>
                            <button
                                onClick={() => setDetailOrder(null)}
                                className="text-text-muted font-bold hover:text-secondary"
                            >
                                Close
                            </button>
                        </div>
                        <div className="space-y-3 text-sm font-bold text-text-muted">
                            <div className="flex justify-between"><span>Status</span><span className="text-secondary">{detailOrder.status}</span></div>
                            <div className="flex justify-between"><span>Total</span><span className="text-secondary">₹{detailOrder.total_amount}</span></div>
                            <div className="flex justify-between"><span>Discount</span><span className="text-secondary">₹{detailOrder.discount_amount}</span></div>
                            <div className="flex justify-between"><span>Final</span><span className="text-secondary">₹{detailOrder.final_amount}</span></div>
                        </div>
                    </div>
                </div>
            )}

            {complaintOrderId && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[32px] p-8 max-w-lg w-full shadow-2xl border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-extrabold text-secondary">Raise Complaint</h3>
                            <button
                                onClick={() => setComplaintOrderId(null)}
                                className="text-text-muted font-bold hover:text-secondary"
                            >
                                Close
                            </button>
                        </div>
                        <p className="text-xs font-bold text-text-muted mb-4">Order #{complaintOrderId}</p>
                        <textarea
                            value={complaintIssue}
                            onChange={(e) => setComplaintIssue(e.target.value)}
                            placeholder="Describe the issue..."
                            className="w-full min-h-[120px] rounded-2xl border border-gray-200 p-4 text-sm font-medium text-secondary outline-none focus:ring-2 focus:ring-primary/20"
                        />
                        <button
                            onClick={submitComplaint}
                            disabled={submittingComplaint}
                            className="w-full mt-6 py-3 rounded-2xl bg-primary text-white font-bold shadow-lg shadow-primary/20 hover:shadow-xl transition-all"
                        >
                            {submittingComplaint ? 'Submitting...' : 'Submit Complaint'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyOrders;
