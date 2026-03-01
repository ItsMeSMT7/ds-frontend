// frontend/src/pages/admin/EditProperty.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { propertyAPI } from '../../api/axios';
import BackButton from '../../components/BackButton';
import MediaUploader from '../../components/MediaUploader';
import MapPicker from '../../components/MapPicker';
import toast from 'react-hot-toast';

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [existingMedia, setExistingMedia] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    type: 'flat',
    category: 'sale',
    description: '',
    price: '',
    address: '',
    latitude: '',
    longitude: '',
    status: 'available'
  });

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      const res = await propertyAPI.getById(id);
      const p = res.data.data;
      setFormData({
        name: p.name || '',
        type: p.type || 'flat',
        category: p.category || 'sale',
        description: p.description || '',
        price: p.price?.toString() || '',
        address: p.address || '',
        latitude: p.latitude?.toString() || '',
        longitude: p.longitude?.toString() || '',
        status: p.status || 'available'
      });
      setExistingMedia(p.media || []);
    } catch (error) {
      toast.error('Property not found');
      navigate('/admin/properties');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLocationSelect = (locationData) => {
    setFormData((prev) => ({
      ...prev,
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      ...(locationData.address ? { address: locationData.address } : {})
    }));
  };

  const handleRemoveExisting = async (mediaId) => {
    try {
      await propertyAPI.deleteMedia(mediaId);
      setExistingMedia((prev) => prev.filter((m) => m.id !== mediaId));
      toast.success('Media deleted');
    } catch (error) {
      toast.error('Failed to delete media');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          data.append(key, value);
        }
      });

      newFiles.forEach((file) => {
        data.append('media', file);
      });

      await propertyAPI.update(id, data);
      toast.success('Property updated successfully!');
      navigate('/admin/properties');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-transition max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <BackButton to="/admin/properties" label="Back to Properties" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">Edit Property</h1>
        <p className="text-[var(--color-text-secondary)] mb-8">
          Update details and re-pin the location if needed
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Details */}
          <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 space-y-5">
            <h2 className="text-lg font-semibold text-[var(--color-text)] flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center text-sm">1</span>
              Basic Details
            </h2>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                Property Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Type</label>
                <div className="relative">
                  <select name="type" value={formData.type} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer">
                    <option value="flat" className="bg-[var(--color-surface)] text-[var(--color-text)]">🏢 Flat</option>
                    <option value="bungalow" className="bg-[var(--color-surface)] text-[var(--color-text)]">🏡 Bungalow</option>
                    <option value="land" className="bg-[var(--color-surface)] text-[var(--color-text)]">🌍 Land</option>
                    <option value="shop" className="bg-[var(--color-surface)] text-[var(--color-text)]">🏪 Shop</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-5 h-5 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Category</label>
                <div className="relative">
                  <select name="category" value={formData.category} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer">
                    <option value="sale" className="bg-[var(--color-surface)] text-[var(--color-text)]">💰 Sale</option>
                    <option value="rent" className="bg-[var(--color-surface)] text-[var(--color-text)]">🔑 Rent</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-5 h-5 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={5}
                className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 resize-none" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Price (₹)</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Status</label>
                <div className="relative">
                  <select name="status" value={formData.status} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer">
                    <option value="available" className="bg-[var(--color-surface)] text-[var(--color-text)]">✅ Available</option>
                    <option value="sold" className="bg-[var(--color-surface)] text-[var(--color-text)]">🔴 Sold</option>
                    <option value="rented" className="bg-[var(--color-surface)] text-[var(--color-text)]">🟡 Rented</option>
                    <option value="on_hold" className="bg-[var(--color-surface)] text-[var(--color-text)]">🟣 On Hold</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-5 h-5 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Location Section with Map */}
          <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 space-y-5">
            <h2 className="text-lg font-semibold text-[var(--color-text)] flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-green-500/10 flex items-center justify-center text-sm">2</span>
              Location & Address
            </h2>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Address will auto-fill when you pin on map"
                className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Map Picker - Shows existing pin if lat/lng exist */}
            <MapPicker
              latitude={formData.latitude}
              longitude={formData.longitude}
              address={formData.address}
              onLocationSelect={handleLocationSelect}
            />
          </div>

          {/* Media Section */}
          <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 space-y-5">
            <h2 className="text-lg font-semibold text-[var(--color-text)] flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-orange-500/10 flex items-center justify-center text-sm">3</span>
              Photos & Videos
            </h2>

            <MediaUploader
              files={newFiles}
              setFiles={setNewFiles}
              previews={newPreviews}
              setPreviews={setNewPreviews}
              existingMedia={existingMedia}
              onRemoveExisting={handleRemoveExisting}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/properties')}
              className="flex-1 py-3.5 rounded-xl border border-white/10 text-[var(--color-text)] hover:bg-white/5 font-medium"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={saving}
              className="flex-1 py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-600/25 disabled:opacity-50"
            >
              {saving ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </span>
              ) : (
                '💾 Save Changes'
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default EditProperty;