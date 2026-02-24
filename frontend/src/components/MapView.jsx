import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Star, ArrowRight, X, Phone, Clock } from 'lucide-react';

const MapView = ({ restaurants, onSelect, onClose }) => {
    const [selectedId, setSelectedId] = React.useState(null);
    const selectedRestaurant = restaurants.find(r => r.id === selectedId);

    const handleNavigate = (r) => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${r.latitude},${r.longitude}`;
        window.open(url, '_blank');
    };

    return (
        <div className="relative w-full h-[600px] bg-slate-100 rounded-[40px] overflow-hidden border border-gray-200 shadow-2xl">
            {/* Mock Map Background */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="w-full h-full bg-[radial-gradient(#e5e7eb_2px,transparent_2px)] [background-size:32px_32px]"></div>
            </div>

            {/* Simulated Road Grid */}
            <div className="absolute inset-0 border-[40px] border-white/30 rounded-[40px] pointer-events-none"></div>

            {/* Markers */}
            <div className="relative w-full h-full">
                {restaurants.map((r, i) => (
                    r.latitude && r.longitude && (
                        <motion.div
                            key={r.id}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="absolute cursor-pointer group"
                            style={{
                                // In a real map, these would be projected coordinates. 
                                // For the mock, we simulate placement near the center
                                left: `${50 + (r.longitude - 77.30) * 500}%`,
                                top: `${50 - (r.latitude - 28.60) * 500}%`
                            }}
                            onClick={() => setSelectedId(r.id)}
                        >
                            <div className={`p-2 rounded-full transition-all duration-300 shadow-xl ${selectedId === r.id ? 'bg-primary scale-125 ring-4 ring-white' : 'bg-white hover:bg-orange-50 hover:scale-110'}`}>
                                <MapPin size={24} className={selectedId === r.id ? 'text-white' : 'text-primary'} title="Restaurant location" />
                            </div>

                            {/* Simple Tooltip */}
                            <div className="absolute top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-secondary text-white text-[10px] font-bold py-1 px-3 rounded-lg pointer-events-none whitespace-nowrap shadow-lg">
                                {r.name}
                            </div>
                        </motion.div>
                    )
                ))}
            </div>

            {/* Overlays */}
            <div className="absolute top-6 left-6 z-10">
                <div className="bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-white shadow-xl max-w-xs">
                    <h3 className="text-secondary font-extrabold text-sm mb-1">Discovery Mode</h3>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Nearby {restaurants.length} Partners</p>
                </div>
            </div>

            <AnimatePresence>
                {selectedRestaurant && (
                    <motion.div
                        initial={{ x: 350, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 350, opacity: 0 }}
                        className="absolute top-6 right-6 bottom-6 w-80 bg-white/95 backdrop-blur-xl rounded-[32px] shadow-3xl border border-white z-20 flex flex-col overflow-hidden"
                    >
                        <button
                            onClick={() => setSelectedId(null)}
                            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-30"
                            title="Close"
                        >
                            <X size={20} className="text-secondary" title="Close" />
                        </button>

                        <div className="h-40 bg-gray-200 overflow-hidden">
                            <img
                                src={`https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80&sig=${selectedRestaurant.id}`}
                                className="w-full h-full object-cover"
                                alt={selectedRestaurant.name}
                            />
                        </div>

                        <div className="p-8 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="text-2xl font-extrabold text-secondary leading-tight">{selectedRestaurant.name}</h4>
                                    <div className="flex items-center gap-1 mt-1">
                                        <Star size={14} className="text-orange-500 fill-orange-500" title="Rating" />
                                        <span className="text-sm font-bold text-secondary">{selectedRestaurant.rating}</span>
                                        <span className="text-xs text-text-muted font-medium ml-1">Excellent</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3 text-sm text-text-muted font-bold">
                                    <div className="p-2 bg-gray-50 rounded-xl"><MapPin size={16} className="text-primary" title="Location" /></div>
                                    Sector 62, Noida ({selectedRestaurant.pin_code})
                                </div>
                                <div className="flex items-center gap-3 text-sm text-text-muted font-bold">
                                    <div className="p-2 bg-gray-50 rounded-xl"><Clock size={16} className="text-primary" title="Delivery time" /></div>
                                    25-35 mins Delivery
                                </div>
                            </div>

                            <div className="mt-auto space-y-3">
                                <button
                                    onClick={() => handleNavigate(selectedRestaurant)}
                                    className="w-full py-4 bg-secondary text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-secondary/20"
                                    title="Get directions"
                                >
                                    <Navigation size={18} title="Get directions" /> GET DIRECTIONS
                                </button>
                                <button
                                    onClick={() => onSelect(selectedRestaurant.id)}
                                    className="w-full py-4 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20"
                                    title="View menu"
                                >
                                    VIEW MENU <ArrowRight size={18} title="View menu" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Map Controls */}
            <div className="absolute bottom-6 left-6 z-10 flex flex-col gap-2">
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <button className="p-3 hover:bg-gray-50 text-secondary border-b border-gray-100 flex items-center justify-center" title="Zoom in">+</button>
                    <button className="p-3 hover:bg-gray-50 text-secondary flex items-center justify-center" title="Zoom out">-</button>
                </div>
            </div>
        </div>
    );
};

export default MapView;
