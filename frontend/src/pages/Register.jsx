import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, MapPin, Briefcase, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'customer',
        pin_code: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const success = await register(formData);
            if (success) {
                toast.success('Account created successfully');
                navigate('/login');
            } else {
                setError('Registration failed. Username or email might be taken.');
                toast.error('Registration failed. Username or email might be taken.');
            }
        } catch (err) {
            setError('An error occurred during registration');
            toast.error('An error occurred during registration');
        } finally {
            setLoading(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-blue-50/30">
            <motion.div
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="sm:mx-auto sm:w-full sm:max-w-2xl"
            >
                <div className="bg-white py-12 px-10 shadow-2xl shadow-blue-900/5 rounded-[40px] border border-stone-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16 pointer-events-none"></div>

                    <div className="text-center mb-10">
                        <h2 className="text-4xl font-extrabold text-secondary tracking-tight">Create Account</h2>
                        <p className="mt-2 text-sm text-text-muted font-medium">Join thousands of smart foodies and delivery partners</p>
                    </div>

                    {error && (
                        <motion.div variants={itemVariants} className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-xl">
                            <p className="text-sm text-red-700 font-bold">{error}</p>
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                        <motion.div variants={itemVariants}>
                            <label className="block text-sm font-bold text-secondary mb-1.5">Username</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} title="Username" />
                                <input name="username" type="text" className="input-field pl-12" placeholder="johndoe" onChange={handleChange} required />
                            </div>
                        </motion.div>

                        <motion.div variants={itemVariants}>
                            <label className="block text-sm font-bold text-secondary mb-1.5">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} title="Email" />
                                <input name="email" type="email" className="input-field pl-12" placeholder="john@example.com" onChange={handleChange} required />
                            </div>
                        </motion.div>

                        <motion.div variants={itemVariants}>
                            <label className="block text-sm font-bold text-secondary mb-1.5">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} title="Password" />
                                <input name="password" type="password" className="input-field pl-12" placeholder="••••••••" onChange={handleChange} required />
                            </div>
                        </motion.div>

                        <motion.div variants={itemVariants}>
                            <label className="block text-sm font-bold text-secondary mb-1.5">Pin Code</label>
                            <div className="relative group">
                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} title="Pin code" />
                                <input name="pin_code" type="text" className="input-field pl-12" placeholder="123456" onChange={handleChange} required />
                            </div>
                        </motion.div>

                        <motion.div variants={itemVariants} className="md:col-span-2">
                            <label className="block text-sm font-bold text-secondary mb-1.5">Join As</label>
                            <div className="relative group">
                                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} title="Role" />
                                <select name="role" className="input-field pl-12 appearance-none cursor-pointer" onChange={handleChange} value={formData.role}>
                                    <option value="customer">Hungry Customer</option>
                                    <option value="restaurant_owner">Restaurant Owner</option>
                                    <option value="delivery_partner">Delivery Partner</option>
                                    <option value="support">Support Hero</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-400">
                                    <ArrowRight className="rotate-90" size={16} title="Select role" />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div variants={itemVariants} className="md:col-span-2 mt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-premium bg-gradient-to-r from-secondary to-slate-800 text-white shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {loading ? <Loader2 className="animate-spin" size={20} title="Loading" /> : 'Create My Account'}
                            </button>
                        </motion.div>
                    </form>

                    <motion.p variants={itemVariants} className="text-center mt-10 text-sm text-text-muted font-medium">
                        Already a member?{' '}
                        <Link to="/login" className="text-primary font-bold hover:underline">Sign In Here</Link>
                    </motion.p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
