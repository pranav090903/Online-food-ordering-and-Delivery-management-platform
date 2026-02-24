import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Bike, MapPin, CheckCircle, Package, User, Navigation, Shield, Award, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const DeliveryDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [isAvailable, setIsAvailable] = useState(true);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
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

    const markDelivered = async (orderId) => {
        try {
            await api.patch(`/orders/${orderId}/status?next_status=delivered`);
            fetchOrders();
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="p-4 bg-primary/10 rounded-3xl animate-pulse"><Bike className="text-primary" size={40} title="Loading" /></div>
        </div>
    );

    const assignedOrders = orders.filter(o => o.status === 'out_for_delivery');
    const pastOrders = orders.filter(o => o.status === 'delivered');
    const earnings = pastOrders.reduce((acc, o) => acc + 40, 0);

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-black rounded-lg uppercase tracking-widest border border-green-200">Platinum Partner</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-secondary tracking-tight">Delivery Portal</h1>
                    <p className="text-text-muted font-bold mt-2 flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
                        {isAvailable ? 'Currently Online & Active' : 'Offline - Not receiving orders'}
                    </p>
                </div>
                <div className="flex items-center gap-6 bg-white p-5 rounded-[32px] shadow-xl shadow-gray-100/50 border border-gray-50 w-full lg:w-auto">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-extrabold text-text-muted uppercase tracking-widest">Duty Status</span>
                        <span className={`text-sm font-bold ${isAvailable ? 'text-green-600' : 'text-gray-400'}`}>
                            {isAvailable ? 'READY FOR JOBS' : 'BREAK TIME'}
                        </span>
                    </div>
                    <button
                        onClick={() => setIsAvailable(!isAvailable)}
                        className={`w-16 h-9 rounded-full transition-all relative p-1 shadow-inner ${isAvailable ? 'bg-primary' : 'bg-gray-200'}`}
                    >
                        <motion.div
                            animate={{ x: isAvailable ? 28 : 0 }}
                            className="w-7 h-7 bg-white rounded-full shadow-lg"
                            title={isAvailable ? 'Online' : 'Offline'}
                        />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                <StatItem label="Today's Wallet" value={`₹${earnings}`} icon={Award} color="bg-orange-500" />
                <StatItem label="Jobs Completed" value={pastOrders.length} icon={Shield} color="bg-blue-500" />
                <StatItem label="Efficiency Score" value="98%" icon={TrendingUp} color="bg-green-500" />
            </div>

            <div className="space-y-8">
                <h2 className="text-2xl font-extrabold text-secondary flex items-center gap-2">
                    Task Queue
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs">{assignedOrders.length}</span>
                </h2>

                <AnimatePresence>
                    {assignedOrders.length === 0 ? (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-gray-100">
                            <Navigation size={48} className="mx-auto text-gray-200 mb-4" title="No tasks" />
                            <p className="text-text-muted font-bold italic">No pending tasks. Stay alert!</p>
                        </motion.div>
                    ) : (
                        assignedOrders.map((order, i) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, x: 50 }}
                                className="bg-white p-10 rounded-[40px] border border-gray-50 shadow-2xl shadow-gray-100/40 relative overflow-hidden group"
                            >
                                <div className="absolute top-0 right-0 p-10 opacity-[0.03] -translate-y-4 translate-x-4">
                                    <Package size={140} title="Order" />
                                </div>

                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
                                    <div className="flex gap-8 items-start">
                                        <div className="p-5 bg-primary/10 rounded-3xl text-primary shadow-inner">
                                            <Package size={32} title="Order" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-black text-primary tracking-widest uppercase">Ongoing Job</span>
                                                <span className="text-xs font-bold text-text-muted">• Order #{order.id}</span>
                                            </div>
                                            <h3 className="text-2xl font-extrabold text-secondary mb-3">Pick up from Gourmet Kitchen</h3>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-sm text-text-muted font-bold">
                                                    <MapPin size={16} className="text-primary" title="Pickup location" /> Sector 62, High Street
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-secondary font-black">
                                                    <CheckCircle size={16} className="text-green-500" title="Status" /> Status: En Route
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 w-full md:w-auto">
                                        <button className="flex items-center justify-center gap-2 py-4 px-10 bg-secondary text-white font-bold rounded-[20px] shadow-xl hover:bg-slate-800 transition-all" title="Open maps">
                                            <Navigation size={18} title="Open maps" /> OPEN MAPS
                                        </button>
                                        <button
                                            onClick={() => markDelivered(order.id)}
                                            className="flex items-center justify-center gap-2 py-4 px-10 bg-primary text-white font-black rounded-[20px] shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-wider"
                                        >
                                            COMPLETE DELIVERY <ChevronRight size={18} title="Complete" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

const StatItem = ({ label, value, icon: Icon, color }) => (
    <motion.div whileHover={{ y: -5 }} className="bg-white p-8 rounded-[32px] border border-gray-50 shadow-xl shadow-gray-100/30 flex items-center justify-between">
        <div>
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">{label}</p>
            <h3 className="text-3xl font-black text-secondary">{value}</h3>
        </div>
        <div className={`p-4 rounded-2xl ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
            <Icon size={24} title={label} />
        </div>
    </motion.div>
);

const TrendingUp = (props) => (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trending-up">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
    </svg>
)

export default DeliveryDashboard;
