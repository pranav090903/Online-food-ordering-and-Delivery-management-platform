import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Users, Store, Bike, Tag, ShieldCheck, Activity, DollarSign, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
    const [offerForm, setOfferForm] = useState({
        code: '',
        description: '',
        flat_discount: 0,
        min_order_value: 0,
        is_platform_wide: true,
        is_first_time_only: false
    });
    const [restaurantForm, setRestaurantForm] = useState({
        name: '',
        pin_code: '',
        delivery_fee: 0,
        latitude: '',
        longitude: ''
    });
    const [complaints, setComplaints] = useState([]);
    const [creatingOffer, setCreatingOffer] = useState(false);
    const [creatingRestaurant, setCreatingRestaurant] = useState(false);

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const response = await api.get('/complaints/');
            setComplaints(response.data.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const createOffer = async (e) => {
        e.preventDefault();
        try {
            setCreatingOffer(true);
            await api.post('/offers/', {
                ...offerForm,
                flat_discount: Number(offerForm.flat_discount),
                min_order_value: Number(offerForm.min_order_value)
            });
            setOfferForm({
                code: '',
                description: '',
                flat_discount: 0,
                min_order_value: 0,
                is_platform_wide: true,
                is_first_time_only: false
            });
            toast.success('Offer created');
        } catch (err) {
            toast.error('Failed to create offer');
        } finally {
            setCreatingOffer(false);
        }
    };

    const createRestaurant = async (e) => {
        e.preventDefault();
        try {
            setCreatingRestaurant(true);
            await api.post('/restaurants/', {
                ...restaurantForm,
                delivery_fee: Number(restaurantForm.delivery_fee),
                latitude: restaurantForm.latitude === '' ? null : Number(restaurantForm.latitude),
                longitude: restaurantForm.longitude === '' ? null : Number(restaurantForm.longitude)
            });
            setRestaurantForm({ name: '', pin_code: '', delivery_fee: 0, latitude: '', longitude: '' });
            toast.success('Restaurant created');
        } catch (err) {
            toast.error('Failed to create restaurant');
        } finally {
            setCreatingRestaurant(false);
        }
    };
    const stats = [
        { label: 'Platform Users', value: '1.2k', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Active Stores', value: '48', icon: Store, color: 'text-orange-600', bg: 'bg-orange-50' },
        { label: 'On-duty Partners', value: '15', icon: Bike, color: 'text-green-600', bg: 'bg-green-50' },
        { label: 'Live Offers', value: '12', icon: Tag, color: 'text-purple-600', bg: 'bg-purple-50' },
    ];

    return (
        <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-extrabold text-secondary mb-12 tracking-tight">System Authority</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                {stats.map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white p-8 rounded-[40px] shadow-2xl shadow-gray-100/50 border border-gray-50 group hover:border-primary/20 transition-all"
                    >
                        <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-6 shadow-inner`}>
                            <stat.icon size={28} title={stat.label} />
                        </div>
                        <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">{stat.label}</p>
                        <h3 className="text-3xl font-black text-secondary">{stat.value}</h3>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 bg-secondary p-10 rounded-[44px] shadow-3xl text-white relative overflow-hidden h-[400px]">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="flex justify-between items-center mb-8 relative z-10">
                        <h3 className="text-2xl font-extrabold flex items-center gap-3"><Activity size={24} className="text-primary" title="Analytics" /> Growth Analytics</h3>
                        <div className="flex gap-2">
                            <button className="px-4 py-2 bg-white/10 rounded-xl text-xs font-bold hover:bg-white/20 transition-all">Today</button>
                            <button className="px-4 py-2 bg-primary text-secondary rounded-xl text-xs font-bold shadow-lg shadow-primary/20">Monthly</button>
                        </div>
                    </div>

                    <div className="h-full flex items-center justify-center border border-white/5 rounded-3xl bg-white/5 backdrop-blur-sm">
                        <div className="text-center group cursor-pointer">
                            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                                <DollarSign size={32} className="text-primary" title="Revenue" />
                            </div>
                            <p className="text-4xl font-black mb-1">₹4.2M</p>
                            <p className="text-white/40 font-bold text-sm">Revenue Generated This Quarter</p>
                            <div className="mt-4 flex items-center justify-center gap-2 text-green-400 font-bold text-xs uppercase tracking-widest">
                                <ArrowUpRight size={14} title="Trend" /> 24% Improvement
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[44px] shadow-2xl shadow-gray-200/50 border border-gray-50">
                    <h3 className="text-2xl font-extrabold mb-8 flex items-center gap-3"><ShieldCheck size={24} className="text-orange-500" title="Approvals" /> Approvals</h3>
                    <div className="space-y-6">
                        {[
                            { name: 'Taco Bell Proposal', time: '2h ago', type: 'Merchant' },
                            { name: 'Subway Renewal', time: '5h ago', type: 'Contract' },
                            { name: 'Sushi Zen Expansion', time: '1d ago', type: 'Merchant' },
                        ].map((item, i) => (
                            <div key={i} className="flex justify-between items-center group cursor-pointer p-4 hover:bg-gray-50 rounded-3xl transition-all border border-transparent hover:border-gray-100">
                                <div>
                                    <h4 className="font-extrabold text-secondary text-sm group-hover:text-primary transition-colors">{item.name}</h4>
                                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{item.type} • {item.time}</p>
                                </div>
                                <button className="h-10 w-10 flex items-center justify-center bg-gray-100 rounded-xl text-secondary hover:bg-primary hover:text-white transition-all shadow-sm" title="Open">
                                    <ArrowUpRight size={18} title="Open" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-8 py-4 bg-gray-100 text-secondary font-bold text-sm rounded-2xl hover:bg-secondary hover:text-white transition-all">VIEW ALL QUEUE</button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-12">
                <form onSubmit={createOffer} className="bg-white p-10 rounded-[40px] shadow-2xl shadow-gray-200/40 border border-gray-100">
                    <h3 className="text-2xl font-extrabold mb-6 flex items-center gap-3"><Tag size={22} className="text-purple-600" title="Offer" /> Create Offer</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <input
                            value={offerForm.code}
                            onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value })}
                            placeholder="Code (e.g. ADMIN50)"
                            className="input-field"
                            required
                        />
                        <input
                            value={offerForm.description}
                            onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
                            placeholder="Description"
                            className="input-field"
                            required
                        />
                        <input
                            type="number"
                            value={offerForm.flat_discount}
                            onChange={(e) => setOfferForm({ ...offerForm, flat_discount: e.target.value })}
                            placeholder="Flat discount"
                            className="input-field"
                        />
                        <input
                            type="number"
                            value={offerForm.min_order_value}
                            onChange={(e) => setOfferForm({ ...offerForm, min_order_value: e.target.value })}
                            placeholder="Min order value"
                            className="input-field"
                        />
                        <label className="flex items-center gap-2 text-xs font-bold text-text-muted">
                            <input
                                type="checkbox"
                                checked={offerForm.is_platform_wide}
                                onChange={(e) => setOfferForm({ ...offerForm, is_platform_wide: e.target.checked })}
                            />
                            Platform wide
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-text-muted">
                            <input
                                type="checkbox"
                                checked={offerForm.is_first_time_only}
                                onChange={(e) => setOfferForm({ ...offerForm, is_first_time_only: e.target.checked })}
                            />
                            First time only
                        </label>
                    </div>
                    <button
                        type="submit"
                        disabled={creatingOffer}
                        className="w-full mt-6 py-3 rounded-2xl bg-secondary text-white font-bold shadow-xl shadow-secondary/20 hover:scale-[1.02] transition-all"
                    >
                        {creatingOffer ? 'Creating...' : 'Create Offer'}
                    </button>
                </form>

                <form onSubmit={createRestaurant} className="bg-white p-10 rounded-[40px] shadow-2xl shadow-gray-200/40 border border-gray-100">
                    <h3 className="text-2xl font-extrabold mb-6 flex items-center gap-3"><Store size={22} className="text-orange-600" title="Restaurant" /> Create Restaurant</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <input
                            value={restaurantForm.name}
                            onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })}
                            placeholder="Restaurant name"
                            className="input-field"
                            required
                        />
                        <input
                            value={restaurantForm.pin_code}
                            onChange={(e) => setRestaurantForm({ ...restaurantForm, pin_code: e.target.value })}
                            placeholder="Pin code"
                            className="input-field"
                            required
                        />
                        <input
                            type="number"
                            value={restaurantForm.delivery_fee}
                            onChange={(e) => setRestaurantForm({ ...restaurantForm, delivery_fee: e.target.value })}
                            placeholder="Delivery fee"
                            className="input-field"
                        />
                        <input
                            value={restaurantForm.latitude}
                            onChange={(e) => setRestaurantForm({ ...restaurantForm, latitude: e.target.value })}
                            placeholder="Latitude"
                            className="input-field"
                        />
                        <input
                            value={restaurantForm.longitude}
                            onChange={(e) => setRestaurantForm({ ...restaurantForm, longitude: e.target.value })}
                            placeholder="Longitude"
                            className="input-field"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={creatingRestaurant}
                        className="w-full mt-6 py-3 rounded-2xl bg-primary text-white font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
                    >
                        {creatingRestaurant ? 'Creating...' : 'Create Restaurant'}
                    </button>
                </form>
            </div>

            <div className="bg-white p-10 rounded-[40px] shadow-2xl shadow-gray-200/40 border border-gray-100 mt-12">
                <h3 className="text-2xl font-extrabold mb-6 flex items-center gap-3"><ShieldCheck size={22} className="text-primary" /> Complaints Overview</h3>
                {complaints.length === 0 ? (
                    <p className="text-sm font-bold text-text-muted">No complaints found.</p>
                ) : (
                    <div className="space-y-4">
                        {complaints.map((c) => (
                            <div key={c.id} className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 bg-gray-50/50">
                                <div>
                                    <p className="text-sm font-extrabold text-secondary">#{c.id} • Order {c.order_id}</p>
                                    <p className="text-xs text-text-muted font-bold">{c.issue}</p>
                                </div>
                                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-xl ${c.status === 'resolved' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                                    {c.status}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
