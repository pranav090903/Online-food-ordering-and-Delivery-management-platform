import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, MessageSquare, ShieldAlert, LifeBuoy, MoreVertical, Search, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';

const SupportDashboard = () => {
    const [tickets, setTickets] = useState([]);
    const [resolutionNotes, setResolutionNotes] = useState({});

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const response = await api.get('/complaints/');
            setTickets(response.data.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const resolveComplaint = async (complaintId) => {
        const notes = resolutionNotes[complaintId] || 'Resolved';
        try {
            await api.patch(`/complaints/${complaintId}/resolve?resolution_notes=${encodeURIComponent(notes)}`);
            fetchComplaints();
            toast.success('Complaint resolved');
        } catch (err) {
            toast.error('Failed to resolve complaint');
        }
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-secondary tracking-tight">Resolution Hub</h1>
                    <p className="text-text-muted font-bold mt-2 flex items-center gap-2">
                        <LifeBuoy size={18} className="text-primary" title="Support" />
                        Support Operating Center
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} title="Search" />
                        <input type="text" placeholder="Search tickets..." className="pl-11 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none md:w-64" />
                    </div>
                    <button className="p-3 bg-white border border-gray-100 rounded-2xl text-text-muted hover:text-primary transition-all shadow-sm" title="Filter"><Filter size={20} title="Filter" /></button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div className="bg-orange-50 border border-orange-100 p-8 rounded-[40px] shadow-xl shadow-orange-900/5">
                    <ShieldAlert className="text-orange-600 mb-4" size={32} title="Critical" />
                    <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-1">Critical Issues</p>
                    <h3 className="text-4xl font-black text-secondary">04</h3>
                </div>
                <div className="bg-blue-50 border border-blue-100 p-8 rounded-[40px] shadow-xl shadow-blue-900/5">
                    <MessageSquare className="text-blue-600 mb-4" size={32} title="Active chats" />
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Active Chats</p>
                    <h3 className="text-4xl font-black text-secondary">18</h3>
                </div>
                <div className="bg-green-50 border border-green-100 p-8 rounded-[40px] shadow-xl shadow-green-900/5">
                    <CheckCircle className="text-green-600 mb-4" size={32} title="Resolved" />
                    <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1">Resolved Today</p>
                    <h3 className="text-4xl font-black text-secondary">24</h3>
                </div>
            </div>

            <div className="bg-white rounded-[44px] shadow-3xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 text-text-muted text-[10px] font-extrabold uppercase tracking-widest border-b border-gray-100">
                                <th className="px-10 py-6">Complaint Ticket</th>
                                <th className="px-10 py-6">Customer</th>
                                <th className="px-10 py-6">Status</th>
                                <th className="px-10 py-6 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {tickets.map((ticket, i) => (
                                <motion.tr
                                    key={ticket.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="hover:bg-gray-50/50 transition-colors group"
                                >
                                    <td className="px-10 py-8">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-black text-secondary">#{ticket.id}</span>
                                            <span className="text-[10px] font-bold text-text-muted mt-1 uppercase tracking-wider">Order {ticket.order_id}</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-gray-100 to-gray-200 flex items-center justify-center text-xs font-bold text-secondary">C</div>
                                            <span className="text-sm font-bold text-secondary">Customer</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${ticket.status === 'pending' ? 'bg-red-50 text-red-600 border-red-100 animate-pulse' : 'bg-green-50 text-green-600 border-green-100'
                                            }`}>
                                            {ticket.status}
                                        </span>
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <input
                                                value={resolutionNotes[ticket.id] || ''}
                                                onChange={(e) => setResolutionNotes({ ...resolutionNotes, [ticket.id]: e.target.value })}
                                                placeholder="Resolution notes"
                                                className="border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-secondary"
                                            />
                                            <button
                                                onClick={() => resolveComplaint(ticket.id)}
                                                className="btn-premium bg-secondary text-white py-2 px-6 text-xs hover:bg-primary transition-all shadow-lg shadow-secondary/10"
                                            >
                                                RESOLVE
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-8 bg-gray-50/30 text-center border-t border-gray-100">
                    <button className="text-text-muted font-bold text-sm hover:text-primary transition-colors flex items-center gap-2 mx-auto">
                        VIEW HISTORICAL RESOLUTIONS <MoreVertical size={16} title="More" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SupportDashboard;
