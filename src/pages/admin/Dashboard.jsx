// frontend/src/pages/admin/Dashboard.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { adminAPI } from '../../api/axios';
import BackButton from '../../components/BackButton';
import {
  HiOutlineUsers,
  HiOutlineOfficeBuilding,
  HiOutlineTag,
  HiOutlineCheckCircle,
  HiOutlineBan,
  HiOutlineClock,
  HiOutlineChatAlt,
  HiOutlinePlus,
  HiOutlineViewGrid
} from 'react-icons/hi';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = stats
    ? [
        { label: 'Total Users', value: stats.totalUsers, icon: HiOutlineUsers, color: 'from-blue-500 to-blue-600' },
        { label: 'Total Properties', value: stats.totalProperties, icon: HiOutlineOfficeBuilding, color: 'from-purple-500 to-purple-600' },
        { label: 'For Rent', value: stats.totalRental, icon: HiOutlineTag, color: 'from-green-500 to-green-600' },
        { label: 'For Sale', value: stats.totalSale, icon: HiOutlineTag, color: 'from-cyan-500 to-cyan-600' },
        { label: 'Available', value: stats.totalAvailable, icon: HiOutlineCheckCircle, color: 'from-emerald-500 to-emerald-600' },
        { label: 'Sold', value: stats.totalSold, icon: HiOutlineBan, color: 'from-red-500 to-red-600' },
        { label: 'Rented', value: stats.totalRented, icon: HiOutlineCheckCircle, color: 'from-yellow-500 to-yellow-600' },
        { label: 'On Hold', value: stats.totalOnHold, icon: HiOutlineClock, color: 'from-orange-500 to-orange-600' }
      ]
    : [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-transition max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <BackButton to="/" label="Back to Home" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text)]">Admin Dashboard</h1>
          <p className="text-[var(--color-text-secondary)]">Overview of your real estate platform</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/properties/add"
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/25"
          >
            <HiOutlinePlus className="w-5 h-5" />
            Add Property
          </Link>
          <Link
            to="/admin/properties"
            className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-surface)] text-[var(--color-text)] rounded-xl font-medium hover:bg-white/10 transition-colors border border-white/10"
          >
            <HiOutlineViewGrid className="w-5 h-5" />
            Manage
          </Link>
          <Link
            to="/admin/chat"
            className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-surface)] text-[var(--color-text)] rounded-xl font-medium hover:bg-white/10 transition-colors border border-white/10"
          >
            <HiOutlineChatAlt className="w-5 h-5" />
            Chat
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-[var(--color-surface)] rounded-2xl p-5 border border-white/10 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-[var(--color-text)]">{stat.value}</span>
            </div>
            <p className="text-sm text-[var(--color-text-secondary)]">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Property Type Stats */}
      {stats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 mb-6"
        >
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-4">By Property Type</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(stats.byType).map(([type, count]) => (
              <div key={type} className="text-center p-4 rounded-xl bg-white/5 border border-white/5">
                <p className="text-2xl font-bold text-[var(--color-text)]">{count}</p>
                <p className="text-sm text-[var(--color-text-secondary)] capitalize">{type === 'shop' ? 'Shop / Store' : type}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/admin/properties"
          className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 hover:border-blue-500/50 transition-all group"
        >
          <HiOutlineOfficeBuilding className="w-8 h-8 text-blue-500 mb-3" />
          <h3 className="font-semibold text-[var(--color-text)] group-hover:text-blue-500 transition-colors">
            Manage Properties
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            View, edit, and manage all property listings
          </p>
        </Link>

        <Link
          to="/admin/properties/add"
          className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 hover:border-orange-500/50 transition-all group"
        >
          <HiOutlinePlus className="w-8 h-8 text-orange-500 mb-3" />
          <h3 className="font-semibold text-[var(--color-text)] group-hover:text-orange-500 transition-colors">
            Add New Property
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Create a new property listing
          </p>
        </Link>

        <Link
          to="/admin/chat"
          className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 hover:border-green-500/50 transition-all group"
        >
          <HiOutlineChatAlt className="w-8 h-8 text-green-500 mb-3" />
          <h3 className="font-semibold text-[var(--color-text)] group-hover:text-green-500 transition-colors">
            Chat Messages
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            View and respond to customer messages
          </p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;