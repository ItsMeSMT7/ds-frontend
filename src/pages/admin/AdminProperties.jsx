// frontend/src/pages/admin/AdminProperties.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { adminAPI, propertyAPI } from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import BackButton from '../../components/BackButton';
import { HiOutlinePencil, HiOutlineTrash, HiOutlinePlus, HiOutlineEye } from 'react-icons/hi';
import toast from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AdminProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ type: 'all', status: 'all' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchProperties();
  }, [filter]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getProperties(filter);
      setProperties(res.data.data);
    } catch (error) {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await propertyAPI.delete(id);
      setProperties((prev) => prev.filter((p) => p.id !== id));
      toast.success('Property deleted!');
      setDeleteConfirm(null);
    } catch (error) {
      toast.error('Failed to delete property');
    }
  };

  const typeButtons = [
    { label: 'All', value: 'all' },
    { label: '🏢 Flat', value: 'flat' },
    { label: '🏡 Bungalow', value: 'bungalow' },
    { label: '🌍 Land', value: 'land' },
    { label: '🏪 Shop', value: 'shop' }
  ];

  const statusButtons = [
    { label: 'All Status', value: 'all' },
    { label: '✅ Available', value: 'available' },
    { label: '🔴 Sold', value: 'sold' },
    { label: '🟡 Rented', value: 'rented' },
    { label: '🟣 On Hold', value: 'on_hold' }
  ];

  return (
    <div className="page-transition max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <BackButton to="/admin" label="Back to Dashboard" />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text)]">Manage Properties</h1>
          <p className="text-[var(--color-text-secondary)]">{properties.length} properties total</p>
        </div>
        <Link
          to="/admin/properties/add"
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/25"
        >
          <HiOutlinePlus className="w-5 h-5" />
          Add Property
        </Link>
      </div>

      {/* Type Filter */}
      <div className="mb-3">
        <p className="text-xs font-medium text-[var(--color-text-secondary)] mb-2">Filter by Type:</p>
        <div className="flex flex-wrap gap-2">
          {typeButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => setFilter((prev) => ({ ...prev, type: btn.value }))}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter.type === btn.value
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : 'bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-white/10 border border-white/10'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Status Filter */}
      <div className="mb-6">
        <p className="text-xs font-medium text-[var(--color-text-secondary)] mb-2">Filter by Status:</p>
        <div className="flex flex-wrap gap-2">
          {statusButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => setFilter((prev) => ({ ...prev, status: btn.value }))}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter.status === btn.value
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                  : 'bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-white/10 border border-white/10'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Properties Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-[var(--color-surface)] rounded-2xl border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-left p-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Image</th>
                  <th className="text-left p-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Property</th>
                  <th className="text-left p-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Price</th>
                  <th className="text-left p-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Type</th>
                  <th className="text-left p-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Category</th>
                  <th className="text-left p-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Status</th>
                  <th className="text-left p-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Media</th>
                  <th className="text-right p-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((property, index) => (
                  <motion.tr
                    key={property.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.03 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="p-4">
                      <img
                        src={
                          property.media?.[0]?.mediaUrl
                            ? `${API_BASE}${property.media[0].mediaUrl}`
                            : 'https://via.placeholder.com/80x60?text=No+Image'
                        }
                        alt=""
                        className="w-16 h-12 rounded-lg object-cover border border-white/10"
                      />
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-[var(--color-text)] text-sm line-clamp-1">
                        {property.name}
                      </p>
                      <p className="text-xs text-[var(--color-text-secondary)] line-clamp-1">
                        {property.address}
                      </p>
                    </td>
                    <td className="p-4 text-sm font-semibold text-[var(--color-text)]">
                      ₹{property.price.toLocaleString('en-IN')}
                    </td>
                    <td className="p-4">
                      <span className="text-xs px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-500 capitalize font-medium">
                        {property.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-lg capitalize font-medium ${
                          property.category === 'sale'
                            ? 'bg-cyan-500/10 text-cyan-500'
                            : 'bg-green-500/10 text-green-500'
                        }`}
                      >
                        {property.category}
                      </span>
                    </td>
                    <td className="p-4">
                      <StatusBadge status={property.status} />
                    </td>
                    <td className="p-4">
                      <span className="text-xs text-[var(--color-text-secondary)]">
                        {property.media?.length || 0} files
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/property/${property.id}`}
                          className="p-2 rounded-lg hover:bg-white/10 text-[var(--color-text-secondary)] transition-colors"
                          title="View"
                        >
                          <HiOutlineEye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/admin/properties/edit/${property.id}`}
                          className="p-2 rounded-lg hover:bg-blue-500/10 text-blue-500 transition-colors"
                          title="Edit"
                        >
                          <HiOutlinePencil className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteConfirm(property.id)}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors"
                          title="Delete"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {properties.length === 0 && (
            <div className="text-center py-16">
              <p className="text-[var(--color-text-secondary)]">
                No properties found matching the filter.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50"
              onClick={() => setDeleteConfirm(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-[var(--color-surface)] rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-white/10">
                <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                  <HiOutlineTrash className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-lg font-bold text-[var(--color-text)] text-center mb-2">
                  Delete Property?
                </h3>
                <p className="text-[var(--color-text-secondary)] text-center text-sm mb-6">
                  This action cannot be undone. The property and all its media will be permanently deleted.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="flex-1 py-2.5 rounded-xl border border-white/10 text-[var(--color-text)] hover:bg-white/5 font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(deleteConfirm)}
                    className="flex-1 py-2.5 rounded-xl bg-red-600 text-white hover:bg-red-700 font-medium transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminProperties;