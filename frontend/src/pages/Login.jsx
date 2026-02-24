import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const success = await login(username, password);
            if (success) {
                toast.success('Logged in successfully');
                navigate('/');
            } else {
                setError('Invalid credentials');
                toast.error('Invalid credentials');
            }
        } catch (err) {
            setError('An error occurred during login');
            toast.error('An error occurred during login');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-80px)] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-orange-50/50">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="sm:mx-auto sm:w-full sm:max-w-md"
            >
                <div className="bg-white py-10 px-8 shadow-2xl shadow-orange-900/5 rounded-3xl border border-white relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20"></div>

                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-extrabold text-secondary tracking-tight">Welcome Back</h2>
                        <p className="mt-2 text-sm text-text-muted">
                            Discover local favorites delivered to your door
                        </p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-xl"
                        >
                            <p className="text-sm text-red-700 font-medium">{error}</p>
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-secondary mb-1">Username</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                                    <Mail size={18} title="Username" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    className="input-field pl-11"
                                    placeholder="Enter your username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-secondary mb-1">Password</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                                    <Lock size={18} title="Password" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    className="input-field pl-11"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input type="checkbox" className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded" />
                                <label className="ml-2 block text-xs text-text-muted font-bold">Remember me</label>
                            </div>
                            <div className="text-xs font-bold">
                                <a href="#" className="text-primary hover:text-primary-dark">Forgot password?</a>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-premium bg-primary text-white shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} title="Loading" />
                            ) : (
                                <>
                                    Sign In <ArrowRight className="ml-2" size={18} title="Sign in" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center pt-8 border-t border-gray-100">
                        <p className="text-sm text-text-muted">
                            New to SmartDine?{' '}
                            <Link to="/register" className="font-bold text-primary hover:text-primary-dark transition-colors">
                                Create an account
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
