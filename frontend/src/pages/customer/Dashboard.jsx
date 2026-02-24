import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Search, Star, Clock, Bike, ArrowRight, Filter, ChevronRight, Map as MapIcon, LayoutGrid, Navigation, MapPin, LifeBuoy } from 'lucide-react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import RestaurantMenu from './RestaurantMenu';
import MyOrders from './MyOrders';
import HelpCenter from './HelpCenter';
import MapView from '../../components/MapView';

const RestaurantCard = ({ restaurant, onClick, index }) => {
    const handleNavigate = (e) => {
        e.stopPropagation();
        const url = `https://www.google.com/maps/dir/?api=1&destination=${restaurant.latitude},${restaurant.longitude}`;
        window.open(url, '_blank');
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -8 }}
            className="bg-white rounded-[32px] overflow-hidden shadow-xl shadow-gray-200/50 border border-gray-100 cursor-pointer group"
            onClick={() => onClick(restaurant.id)}
        >
            <div className="h-56 bg-gray-200 relative overflow-hidden">
                <img
                    src={`https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80&sig=${restaurant.id}`}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md py-1.5 px-3 rounded-2xl flex items-center gap-1 font-bold text-sm shadow-lg">
                    <Star size={14} className="text-orange-500 fill-orange-500" title="Rating" />
                    {restaurant.rating?.toFixed(1) || '0.0'}
                </div>
                <div className="absolute bottom-4 left-4 bg-secondary/80 backdrop-blur-md py-1 px-3 rounded-xl text-[10px] font-bold text-white tracking-widest uppercase">
                    {restaurant.pin_code}
                </div>

                {/* Direction Overlay */}
                <button
                    onClick={handleNavigate}
                    className="absolute bottom-4 right-4 bg-primary text-white p-2.5 rounded-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-lg hover:scale-110"
                    title="Get Directions"
                >
                    <Navigation size={18} title="Get Directions" />
                </button>
            </div>
            <div className="p-8">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-extrabold text-secondary group-hover:text-primary transition-colors">{restaurant.name}</h3>
                </div>
                <div className="flex items-center gap-4 text-text-muted text-xs font-bold mb-6">
                    <div className="flex items-center gap-1.5"><Clock size={14} className="text-primary" title="Estimated time" /> 20-30 min</div>
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-200"></div>
                    <div className="flex items-center gap-1.5"><Bike size={14} className="text-primary" title="Delivery" /> Free Delivery</div>
                </div>
                <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">View Delicacies</span>
                    <ArrowRight size={16} className="text-gray-300 group-hover:text-primary group-hover:translate-x-1 transition-all" title="View" />
                </div>
            </div>
        </motion.div>
    );
};

const CustomerDashboard = () => {
    const { user } = useAuth();
    const [restaurants, setRestaurants] = useState([]);
    const [topRestaurants, setTopRestaurants] = useState([]);
    const [search, setSearch] = useState('');
    const [pincode, setPincode] = useState(user?.pin_code || '');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'
    const navigate = useNavigate();

    useEffect(() => {
        fetchRestaurants();
        fetchTopRestaurants();
    }, [pincode]);

    const fetchRestaurants = async () => {
        try {
            const response = await api.get(`/restaurants/?pin_code=${pincode}`);
            setRestaurants(response.data.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchTopRestaurants = async () => {
        try {
            const response = await api.get(`/restaurants/top?pin_code=${pincode}&limit=3`);
            setTopRestaurants(response.data.data);
        } catch (err) {
            console.error(err);
        }
    };

    const filtered = (restaurants || []).filter(r => r.name?.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="min-h-screen pb-20">
            <Routes>
                <Route path="/" element={
                    <div className="container mx-auto px-4 py-8">
                        <header className="mb-16 text-center max-w-4xl mx-auto pt-10">
                            <motion.h1
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight tracking-tight text-secondary"
                            >
                                Fuel your day with <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent italic">SmartDine</span>
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-lg text-text-muted mb-10 font-medium"
                            >
                                The fastest way to get your favorite meals delivered by our smart logistics network.
                            </motion.p>

                            <div className="max-w-2xl mx-auto flex gap-3">
                                <div className="relative flex-1 group">
                                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" title="Search" />
                                    <input
                                        type="text"
                                        placeholder="Search for restaurants or dishes..."
                                        className="w-full pl-14 pr-6 py-5 rounded-[28px] shadow-2xl shadow-orange-900/10 border-none bg-white text-lg focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>
                                <div className="relative w-48 group">
                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={20} title="Pincode" />
                                    <input
                                        type="text"
                                        placeholder="Pincode"
                                        maxLength={6}
                                        className="w-full pl-12 pr-4 py-5 rounded-[28px] shadow-2xl shadow-orange-900/10 border-none bg-white text-lg focus:ring-4 focus:ring-primary/10 transition-all outline-none font-bold text-secondary"
                                        value={pincode}
                                        onChange={(e) => setPincode(e.target.value)}
                                    />
                                </div>
                                <div className="flex gap-2 bg-white/80 backdrop-blur-md p-2 rounded-[28px] shadow-xl border border-white">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={`p-4 rounded-2xl transition-all ${viewMode === 'grid' ? 'bg-secondary text-white shadow-lg' : 'text-text-muted hover:bg-gray-100'}`}
                                        title="Grid view"
                                    >
                                        <LayoutGrid size={24} title="Grid view" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('map')}
                                        className={`p-4 rounded-2xl transition-all ${viewMode === 'map' ? 'bg-secondary text-white shadow-lg' : 'text-text-muted hover:bg-gray-100'}`}
                                        title="Map view"
                                    >
                                        <MapIcon size={24} title="Map view" />
                                    </button>
                                </div>
                                <button className="bg-primary text-white p-5 rounded-[28px] hover:bg-orange-600 transition-colors shadow-lg" title="Filters">
                                    <Filter size={24} title="Filters" />
                                </button>
                            </div>
                        </header>

                        {viewMode === 'map' ? (
                            <section className="mb-16">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="bg-primary/10 p-2 rounded-xl">
                                        <MapIcon className="text-primary" size={24} title="Map" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-extrabold text-secondary">Area Discovery</h2>
                                        <p className="text-text-muted font-medium">Explore restaurants on the map</p>
                                    </div>
                                </div>
                                <MapView
                                    restaurants={filtered}
                                    onSelect={(id) => navigate(`/customer/restaurant/${id}`)}
                                />
                            </section>
                        ) : (
                            <>
                                {topRestaurants.length > 0 && !search && (
                                    <section className="mb-16">
                                        <div className="flex items-center gap-3 mb-8">
                                            <div className="bg-primary/10 p-2 rounded-xl">
                                                <Star className="text-primary" size={24} title="Top rated" />
                                            </div>
                                            <div>
                                                <h2 className="text-3xl font-extrabold text-secondary">Top Rated in {pincode || 'Nearby'}</h2>
                                                <p className="text-text-muted font-medium">Handpicked flavors for you</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                            {(topRestaurants || []).map((r, i) => (
                                                <RestaurantCard key={`top-${r.id}`} restaurant={r} index={i} onClick={(id) => navigate(`/customer/restaurant/${id}`)} />
                                            ))}
                                        </div>
                                        <div className="mt-10 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                                    </section>
                                )}

                                <section>
                                    <div className="flex justify-between items-end mb-10">
                                        <div>
                                            <h2 className="text-3xl font-extrabold text-secondary flex items-center gap-3">
                                                Nearby Favorites
                                                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                                            </h2>
                                            <p className="text-text-muted font-medium mt-1">Gourmet experiences at your doorstep</p>
                                        </div>
                                        <button className="text-primary font-bold flex items-center gap-2 hover:gap-3 transition-all" title="View all">
                                            View All <ArrowRight size={18} title="View all" />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                        {filtered?.map((r, i) => (
                                            <RestaurantCard key={r.id} restaurant={r} index={i} onClick={(id) => navigate(`/customer/restaurant/${id}`)} />
                                        ))}
                                    </div>
                                </section>
                            </>
                        )}

                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="fixed bottom-10 right-10 z-40 flex flex-col gap-3"
                        >
                            <button
                                onClick={() => navigate('/customer/help')}
                                className="bg-white text-secondary shadow-2xl shadow-gray-200/50 py-4 px-6 rounded-[24px] flex items-center gap-3 font-bold hover:bg-primary hover:text-white transition-all group"
                                title="Help Center"
                            >
                                <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-white/20 transition-transform">
                                    <LifeBuoy size={18} title="Help Center" />
                                </div>
                                Help Center
                            </button>
                            <button
                                onClick={() => navigate('/customer/orders')}
                                className="bg-secondary text-white shadow-2xl shadow-secondary/40 py-5 px-8 rounded-[30px] flex items-center gap-3 font-bold hover:bg-primary transition-all group"
                                title="Track My Orders"
                            >
                                <div className="bg-white/20 p-2 rounded-xl group-hover:rotate-12 transition-transform">
                                    <Clock size={20} title="Track My Orders" />
                                </div>
                                Track My Orders
                            </button>
                        </motion.div>
                    </div>
                } />
                <Route path="/restaurant/:id" element={<RestaurantMenu />} />
                <Route path="/orders" element={<MyOrders />} />
                <Route path="/help" element={<HelpCenter />} />
            </Routes>
        </div>
    );
}

export default CustomerDashboard;
