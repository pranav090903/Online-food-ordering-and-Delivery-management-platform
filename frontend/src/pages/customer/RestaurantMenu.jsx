import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ShoppingCart, Plus, Minus, Tag, ArrowLeft, Star, Clock, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const RestaurantMenu = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [restaurant, setRestaurant] = useState(null);
    const [menu, setMenu] = useState([]);
    const [cart, setCart] = useState({});
    const [offers, setOffers] = useState([]);
    const [selectedOffer, setSelectedOffer] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [rRes, mRes] = await Promise.all([
                api.get(`/restaurants/${id}`),
                api.get(`/restaurants/${id}/menu`)
            ]);
            setRestaurant(rRes.data.data);
            setMenu(mRes.data.data);

            const oRes = await api.get(`/offers/eligible?restaurant_id=${id}&order_value=0`);
            setOffers(oRes.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateCart = (dishId, delta) => {
        setCart(prev => {
            const newQty = (prev[dishId] || 0) + delta;
            if (newQty <= 0) {
                const { [dishId]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [dishId]: newQty };
        });
    };

    const calculateTotal = () => {
        return Object.entries(cart).reduce((acc, [dishId, qty]) => {
            const dish = (menu || []).find(d => d.id === parseInt(dishId));
            return acc + (dish?.price || 0) * qty;
        }, 0);
    };

    const placeOrder = async () => {
        const items = Object.entries(cart).map(([dishId, qty]) => ({
            dish_id: parseInt(dishId),
            quantity: qty
        }));

        try {
            const response = await api.post('/orders/', {
                restaurant_id: parseInt(id),
                items,
                offer_code: selectedOffer?.code
            });
            if (response.data.success) {
                toast.success('Order placed successfully');
                navigate('/customer/orders');
            }
        } catch (err) {
            toast.error('Failed: ' + (err.response?.data?.detail || 'Unknown error'));
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="text-primary"><Info size={40} title="Loading" /></motion.div>
        </div>
    );

    const total = calculateTotal();
    const discount = selectedOffer ? (selectedOffer.flat_discount || (total * (selectedOffer.discount_percentage / 100))) : 0;
    const finalTotal = total - discount;

    const categories = [...new Set((menu || []).map(d => d.category || "General"))];

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col lg:flex-row gap-12">
                <div className="flex-1">
                    <motion.button
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={() => navigate('/customer')}
                        className="flex items-center gap-2 text-text-muted hover:text-primary transition-colors font-bold mb-8 group"
                    >
                        <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 group-hover:bg-primary group-hover:text-white transition-all">
                            <ArrowLeft size={18} title="Back" />
                        </div>
                        Back to Explore
                    </motion.button>

                    <div className="mb-12 relative p-8 bg-white rounded-[40px] shadow-2xl shadow-gray-100 border border-gray-50 overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full translate-x-1/2 -translate-y-1/2"></div>
                        <div className="relative z-10">
                            <h1 className="text-5xl font-extrabold text-secondary mb-4 tracking-tight">{restaurant?.name}</h1>
                            <div className="flex flex-wrap items-center gap-6 text-sm font-bold">
                                <span className="bg-orange-50 text-orange-600 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-sm border border-orange-100 italic">
                                    <Star size={18} className="fill-orange-600" title="Rating" /> {restaurant?.rating || '4.8'} Rating
                                </span>
                                <span className="text-text-muted flex items-center gap-2"><Clock size={18} className="text-primary" title="Delivery time" /> 25-30 Mins Delivery</span>
                                <span className="text-secondary bg-primary/10 px-4 py-2 rounded-2xl border border-primary/10">Location Code: {restaurant?.pin_code}</span>
                            </div>
                        </div>
                    </div>

                    <div className="sticky top-24 z-20 mb-12 bg-white/80 backdrop-blur-xl p-2 rounded-3xl border border-gray-100 shadow-xl shadow-gray-100/20 flex gap-2 overflow-x-auto no-scrollbar">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => document.getElementById(`category-${cat}`).scrollIntoView({ behavior: 'smooth', block: 'center' })}
                                className="px-6 py-3 rounded-2xl text-sm font-extrabold text-secondary hover:bg-primary hover:text-white transition-all whitespace-nowrap bg-gray-50 border border-gray-100"
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-16">
                        {categories.map(cat => (
                            <div key={cat} id={`category-${cat}`} className="scroll-mt-48">
                                <div className="flex items-center gap-4 mb-8">
                                    <h2 className="text-3xl font-extrabold text-secondary">{cat}</h2>
                                    <div className="flex-1 h-px bg-gradient-to-r from-gray-200 to-transparent"></div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {(menu || []).filter(d => (d.category || "General") === cat).map(dish => (
                                        <motion.div
                                            key={dish.id}
                                            whileHover={{ y: -8, scale: 1.02 }}
                                            className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-xl shadow-gray-200/30 flex gap-6 group relative overflow-hidden"
                                        >
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full translate-x-12 -translate-y-12"></div>
                                            <div className="w-28 h-28 bg-gray-100 rounded-3xl overflow-hidden shadow-inner flex-shrink-0 relative z-10">
                                                <img
                                                    src={`https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=80&sig=${dish.id}`}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                    alt={dish.name}
                                                />
                                            </div>
                                            <div className="flex-1 flex flex-col justify-between relative z-10">
                                                <div>
                                                    <div className="flex justify-between items-start">
                                                        <h3 className="text-xl font-extrabold text-secondary group-hover:text-primary transition-colors leading-tight">{dish.name}</h3>
                                                        <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded-lg font-bold border border-green-100 tracking-tighter">BESTSELLER</span>
                                                    </div>
                                                    <p className="text-sm text-text-muted mt-2 line-clamp-2 font-medium leading-relaxed">{dish.description}</p>
                                                </div>
                                                <div className="flex justify-between items-center mt-6">
                                                    <span className="text-2xl font-black text-secondary">₹{dish.price}</span>
                                                    <div className="flex items-center gap-4 bg-secondary p-1.5 rounded-2xl shadow-lg border border-white/10">
                                                        <button
                                                            onClick={() => updateCart(dish.id, -1)}
                                                            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all"
                                                        >
                                                            <Minus size={16} title="Decrease quantity" />
                                                        </button>
                                                        <span className="w-6 text-center font-black text-white text-lg">{cart[dish.id] || 0}</span>
                                                        <button
                                                            onClick={() => updateCart(dish.id, 1)}
                                                            className="p-2 bg-primary hover:bg-primary-hover text-secondary rounded-xl transition-all"
                                                        >
                                                            <Plus size={16} title="Increase quantity" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="w-full lg:w-[420px]">
                    <div className="bg-secondary p-10 rounded-[50px] shadow-3xl text-white sticky top-28 overflow-hidden border border-white/5">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full translate-x-20 -translate-y-20 blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full -translate-x-10 translate-y-10"></div>

                        <div className="relative z-10">
                            <h2 className="text-3xl font-black mb-10 flex items-center gap-4">
                                <div className="bg-primary/20 p-2.5 rounded-2xl">
                                    <ShoppingCart size={28} className="text-primary" title="Cart" />
                                </div>
                                Your Order
                            </h2>

                            <AnimatePresence mode="wait">
                                {Object.keys(cart).length === 0 ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="text-center py-20"
                                    >
                                        <div className="bg-white/5 w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 border border-white/5">
                                            <ShoppingCart size={40} className="text-white/20" title="Empty cart" />
                                        </div>
                                        <p className="text-white/80 text-xl font-bold">Your bag is empty</p>
                                        <p className="text-white/30 text-sm mt-3 max-w-[200px] mx-auto leading-relaxed">Delicious meals are just a few clicks away!</p>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        <div className="space-y-6 mb-10 max-h-[350px] overflow-y-auto pr-4 custom-scrollbar">
                                            {Object.entries(cart).map(([dishId, qty]) => {
                                                const dish = (menu || []).find(d => d.id === parseInt(dishId));
                                                return (
                                                    <motion.div
                                                        layout
                                                        key={dishId}
                                                        className="flex justify-between items-center group bg-white/5 p-4 rounded-3xl border border-white/5 transition-colors hover:bg-white/10"
                                                    >
                                                        <div className="flex flex-col">
                                                            <span className="font-extrabold text-white text-lg">{dish?.name}</span>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <span className="text-[11px] text-primary font-black tracking-widest uppercase">QTY: {qty}</span>
                                                                <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                                                                <span className="text-[11px] text-white/40 font-bold">₹{dish?.price} EACH</span>
                                                            </div>
                                                        </div>
                                                        <span className="font-black text-xl text-primary">₹{(dish?.price || 0) * qty}</span>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>

                                        <div className="border-t border-white/10 pt-8 mb-10">
                                            <div className="flex items-center justify-between mb-4">
                                                <label className="text-[11px] font-black text-white/40 tracking-[0.2em] uppercase flex items-center gap-2">
                                                    <Tag size={12} className="text-primary" title="Offer" /> Special Offer
                                                </label>
                                                {selectedOffer && (
                                                    <span className="text-[10px] bg-primary text-secondary px-2 py-0.5 rounded-full font-black animate-pulse">SAVED ¥{discount}</span>
                                                )}
                                            </div>
                                            <div className="relative group">
                                                <Tag className="absolute left-5 top-1/2 -translate-y-1/2 text-primary group-focus-within:scale-110 transition-transform" size={18} title="Promo code" />
                                                <select
                                                    className="w-full bg-white/5 border border-white/10 rounded-[20px] py-4 pl-12 pr-6 text-sm font-black text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                                                    onChange={(e) => setSelectedOffer(offers.find(o => o.code === e.target.value))}
                                                    value={selectedOffer?.code || ""}
                                                >
                                                    <option value="" className="bg-secondary text-white">Select a promo code</option>
                                                    {(offers || []).map(o => (
                                                        <option key={o.id} value={o.code} className="bg-secondary text-white">
                                                            {o.code} — {o.flat_discount ? `₹${o.flat_discount} OFF` : `${o.discount_percentage}% OFF`}
                                                        </option>
                                                    ))}
                                                </select>
                                                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-white/20 group-hover:text-primary transition-colors">
                                                    <Plus size={20} title="Select" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4 mb-10 bg-white/5 p-8 rounded-[32px] border border-white/5 relative group overflow-hidden">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full translate-x-16 -translate-y-16 group-hover:scale-125 transition-transform duration-700"></div>
                                            <div className="flex justify-between text-base font-bold text-white/60 relative z-10">
                                                <span>Subtotal</span>
                                                <span>₹{total}</span>
                                            </div>
                                            {selectedOffer && (
                                                <motion.div initial={{ x: -10 }} animate={{ x: 0 }} className="flex justify-between text-base text-primary font-black flex items-center gap-2 relative z-10">
                                                    <span className="flex items-center gap-2"><Tag size={16} title="Promo" /> Promo ({selectedOffer.code})</span>
                                                    <span>- ₹{discount}</span>
                                                </motion.div>
                                            )}
                                            <div className="flex justify-between text-3xl font-black border-t border-white/10 pt-6 mt-4 relative z-10">
                                                <span>Total Bill</span>
                                                <span className="text-primary drop-shadow-[0_0_15px_rgba(255,107,0,0.3)]">₹{finalTotal}</span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={placeOrder}
                                            className="w-full relative group"
                                        >
                                            <div className="absolute inset-0 bg-primary/20 blur-2xl group-hover:bg-primary/40 transition-all"></div>
                                            <div className="relative btn-premium bg-primary text-secondary py-6 text-2xl font-black shadow-3xl hover:translate-y-[-4px] active:translate-y-0 transition-all rounded-[24px]">
                                                Place Order Now
                                            </div>
                                        </button>
                                        <p className="text-center text-white/20 text-[10px] font-bold mt-6 tracking-widest uppercase italic">Smart Logistics Enabled ⚡</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RestaurantMenu;
