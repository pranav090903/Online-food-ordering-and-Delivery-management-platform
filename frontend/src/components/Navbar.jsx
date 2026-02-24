import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, ShoppingBag, MapPin, Search, Bell } from 'lucide-react';
import { toast } from 'react-toastify';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        toast.info('Logged out');
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 py-3 shadow-sm">
            <div className="container mx-auto px-4 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group no-underline">
                    <div className="bg-gradient-to-br from-primary to-primary-dark p-2 rounded-2xl shadow-lg transform group-hover:rotate-6 transition-transform" title="Home">
                        <ShoppingBag className="text-white" size={24} title="Home" />
                    </div>
                    <span className="text-2xl font-extrabold tracking-tight text-secondary">
                        Smart<span className="text-primary">Dine</span>
                    </span>
                </Link>

                {user && (
                    <div className="hidden md:flex items-center gap-8">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} title="Search" />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="pl-10 pr-4 py-2 bg-gray-100 border-none rounded-2xl text-sm w-64 focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>

                        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-2xl text-primary text-sm font-semibold" title="Current location">
                            <MapPin size={16} title="Current location" />
                            <span>Sector 62, Noida</span>
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-4">
                    {user ? (
                        <>
                            <button className="p-2 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-xl transition-all relative" title="Notifications">
                                <Bell size={20} title="Notifications" />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                            </button>

                            <div className="h-8 w-[1px] bg-gray-200 mx-2"></div>

                            <div className="flex items-center gap-3">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-bold text-secondary leading-none">{user.username || 'Guest User'}</p>
                                    <p className="text-[10px] font-bold text-primary uppercase tracking-wider">{user.role}</p>
                                </div>
                                <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-primary/20 to-primary/5 flex items-center justify-center border border-primary/20">
                                    <span className="font-bold text-primary">{user.username?.charAt(0).toUpperCase() || 'U'}</span>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="ml-2 p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 hover:rounded-xl transition-all"
                                    title="Logout"
                                >
                                    <LogOut size={20} />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex gap-4">
                            <Link to="/login" className="px-5 py-2.5 text-sm font-bold text-gray-600 hover:text-primary transition-colors">Sign In</Link>
                            <Link to="/register" className="px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">Sign Up</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
