import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Package, TrendingUp, Users, CheckCircle, Clock, ArrowRight, User, MoreHorizontal, ChefHat } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-xl shadow-gray-100/50 flex items-center gap-6"
    >
        <div className={`p-4 rounded-2xl ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
            <Icon size={24} title={title} />
        </div>
        <div>
            <p className="text-xs font-bold text-text-muted uppercase tracking-widest">{title}</p>
            <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-extrabold text-secondary">{value}</h3>
                {trend && <span className="text-[10px] font-bold text-green-500">{trend}</span>}
            </div>
        </div>
    </motion.div>
);

const RestaurantDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [restaurantForm, setRestaurantForm] = useState({
        name: '',
        pin_code: '',
        delivery_fee: 0,
        latitude: '',
        longitude: ''
    });
    const [dishForm, setDishForm] = useState({
        restaurant_id: '',
        name: '',
        description: '',
        price: 0,
        category: 'General'
    });
    const [creatingRestaurant, setCreatingRestaurant] = useState(false);
    const [creatingDish, setCreatingDish] = useState(false);

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000);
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

    const updateStatus = async (orderId, nextStatus) => {
        try {
            await api.patch(`/orders/${orderId}/status?next_status=${nextStatus}`);
            fetchOrders();
        } catch (err) {
            toast.error("Transition failed: " + (err.response?.data?.detail || "Unknown error"));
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

    const addDish = async (e) => {
        e.preventDefault();
        if (!dishForm.restaurant_id) {
            toast.warning('Restaurant ID is required');
            return;
        }
        try {
            setCreatingDish(true);
            await api.post(`/restaurants/${dishForm.restaurant_id}/dishes`, {
                name: dishForm.name,
                description: dishForm.description,
                price: Number(dishForm.price),
                category: dishForm.category,
                is_available: true
            });
            setDishForm({ restaurant_id: '', name: '', description: '', price: 0, category: 'General' });
            toast.success('Dish added');
        } catch (err) {
            toast.error('Failed to add dish');
        } finally {
            setCreatingDish(false);
        }
    };

    if (loading) return (
        <div className="container py-20 flex justify-center">
            <div className="animate-spin p-4 bg-primary/10 rounded-full text-primary"><ChefHat size={32} title="Loading" /></div>
        </div>
    );

    const activeOrders = orders.filter(o => o.status !== 'delivered');
    const revenue = orders.filter(o => o.status === 'delivered').reduce((acc, o) => acc + o.final_amount, 0);

    return (
        <div className="container mx-auto px-4 py-12">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-secondary tracking-tight">Kitchen Console</h1>
                    <p className="text-text-muted font-bold mt-2">Managing <span className="text-primary">{activeOrders.length} active sessions</span></p>
                </div>
                <div className="flex gap-4">
                    <button className="px-6 py-3 bg-white border border-gray-100 rounded-2xl font-bold text-sm shadow-sm hover:shadow-md transition-all">Export Report</button>
                    <button className="px-6 py-3 bg-secondary text-white rounded-2xl font-bold text-sm shadow-xl shadow-secondary/20 hover:scale-105 active:scale-95 transition-all">Go Live</button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                <StatCard title="Total Revenue" value={`₹${revenue}`} icon={TrendingUp} color="bg-green-500" trend="+12%" />
                <StatCard title="Active Orders" value={activeOrders.length} icon={Package} color="bg-orange-500" />
                <StatCard title="Happy Customers" value="482" icon={Users} color="bg-blue-500" trend="+5%" />
                <StatCard title="Avg Prep Time" value="18m" icon={Clock} color="bg-purple-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
                <form onSubmit={createRestaurant} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-xl shadow-gray-100/50">
                    <h3 className="text-xl font-extrabold text-secondary mb-6">Create Restaurant</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            value={restaurantForm.name}
                            onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })}
                            placeholder="Name"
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
                        className="w-full mt-6 py-3 rounded-2xl bg-secondary text-white font-bold shadow-xl shadow-secondary/20 hover:scale-[1.02] transition-all"
                    >
                        {creatingRestaurant ? 'Creating...' : 'Create Restaurant'}
                    </button>
                </form>

                <form onSubmit={addDish} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-xl shadow-gray-100/50">
                    <h3 className="text-xl font-extrabold text-secondary mb-6">Add Dish</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            value={dishForm.restaurant_id}
                            onChange={(e) => setDishForm({ ...dishForm, restaurant_id: e.target.value })}
                            placeholder="Restaurant ID"
                            className="input-field"
                            required
                        />
                        <input
                            value={dishForm.name}
                            onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                            placeholder="Dish name"
                            className="input-field"
                            required
                        />
                        <input
                            value={dishForm.description}
                            onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                            placeholder="Description"
                            className="input-field"
                            required
                        />
                        <input
                            type="number"
                            value={dishForm.price}
                            onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })}
                            placeholder="Price"
                            className="input-field"
                            required
                        />
                        <input
                            value={dishForm.category}
                            onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })}
                            placeholder="Category"
                            className="input-field"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={creatingDish}
                        className="w-full mt-6 py-3 rounded-2xl bg-primary text-white font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
                    >
                        {creatingDish ? 'Adding...' : 'Add Dish'}
                    </button>
                </form>
            </div>

            <div className="bg-white rounded-[40px] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex justify-between items-center">
                    <h2 className="text-xl font-extrabold text-secondary">Incoming Deliveries</h2>
                    <button className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-text-muted" title="More options"><MoreHorizontal title="More options" /></button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 text-text-muted text-[10px] font-extrabold uppercase tracking-widest">
                                <th className="px-8 py-5">Order Context</th>
                                <th className="px-8 py-5">Status</th>
                                <th className="px-8 py-5 text-right">Bill</th>
                                <th className="px-8 py-5 text-center">Action Control</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            <AnimatePresence>
                                {activeOrders.map((order) => (
                                    <motion.tr
                                        key={order.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="hover:bg-gray-50/50 transition-colors group"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10">
                                                    <Package className="text-primary" size={20} title="Order" />
                                                </div>
                                                <div>
                                                    <p className="font-extrabold text-secondary text-sm">Order #{order.id}</p>
                                                    <p className="text-[10px] font-bold text-text-muted uppercase">3 Items • 2m ago</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${order.status === 'placed' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                                    order.status === 'preparing' ? 'bg-blue-50 text-blue-600 border-blue-100 animate-pulse' :
                                                        'bg-purple-50 text-purple-600 border-purple-100'
                                                }`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right font-extrabold text-secondary">
                                            ₹{order.final_amount}
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-center gap-2">
                                                {order.status === 'placed' && (
                                                    <button
                                                        onClick={() => updateStatus(order.id, 'accepted')}
                                                        className="px-4 py-2 bg-green-500 text-white text-[10px] font-bold rounded-xl shadow-lg shadow-green-500/20 hover:scale-105 active:scale-95 transition-all"
                                                    >
                                                        ACCEPT
                                                    </button>
                                                )}
                                                {order.status === 'accepted' && (
                                                    <button
                                                        onClick={() => updateStatus(order.id, 'preparing')}
                                                        className="px-4 py-2 bg-blue-500 text-white text-[10px] font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all"
                                                    >
                                                        START COOKING
                                                    </button>
                                                )}
                                                {order.status === 'preparing' && (
                                                    <button
                                                        onClick={() => updateStatus(order.id, 'out_for_delivery')}
                                                        className="px-4 py-2 bg-purple-500 text-white text-[10px] font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:scale-105 active:scale-95 transition-all"
                                                    >
                                                        READY FOR PICKUP
                                                    </button>
                                                )}
                                                {(order.status === 'out_for_delivery' || order.status === 'delivered') && (
                                                    <span className="text-[10px] font-bold text-text-muted flex items-center gap-1">
                                                        <CheckCircle size={14} className="text-green-500" title="Logged" /> LOGGED
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                    {activeOrders.length === 0 && (
                        <div className="py-20 text-center">
                            <ChefHat size={48} className="mx-auto text-gray-200 mb-4" />
                            <p className="text-text-muted font-bold">No orders to prepare right now.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RestaurantDashboard;
