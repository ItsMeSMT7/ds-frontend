// frontend/src/pages/admin/AddProperty.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { propertyAPI } from '../../api/axios';
import BackButton from '../../components/BackButton';
import MediaUploader from '../../components/MediaUploader';
import MapPicker from '../../components/MapPicker';
import toast from 'react-hot-toast';

const AddProperty = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Called when admin pins a location on the map
  const handleLocationSelect = (locationData) => {
    setFormData((prev) => ({
      ...prev,
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      // Only update address if it's currently empty or user hasn't typed one
      ...((!prev.address || prev.address.length < 5) && locationData.address
        ? { address: locationData.address }
        : {})
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.description || !formData.price || !formData.address) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          data.append(key, value);
        }
      });

      files.forEach((file) => {
        data.append('media', file);
      });

      await propertyAPI.create(data);
      toast.success('Property created successfully!');
      navigate('/admin/properties');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-transition max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <BackButton to="/admin/properties" label="Back to Properties" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">
          Add New Property
        </h1>
        <p className="text-[var(--color-text-secondary)] mb-8">
          Fill in the details and pin the exact location on the map
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Details */}
          <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 space-y-5">
            <h2 className="text-lg font-semibold text-[var(--color-text)] flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center text-sm">1</span>
              Basic Details
            </h2>

            {/* Property Name */}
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
                placeholder="e.g. Luxury 3BHK Apartment in Downtown"
                className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Type & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                  Property Type <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
                  >
                    <option value="flat" className="bg-[var(--color-surface)] text-[var(--color-text)]">🏢 Flat / Apartment</option>
                    <option value="bungalow" className="bg-[var(--color-surface)] text-[var(--color-text)]">🏡 Bungalow / Villa</option>
                    <option value="land" className="bg-[var(--color-surface)] text-[var(--color-text)]">🌍 Land / Plot</option>
                    <option value="shop" className="bg-[var(--color-surface)] text-[var(--color-text)]">🏪 Shop / Store</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-5 h-5 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                  Category <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
                  >
                    <option value="sale" className="bg-[var(--color-surface)] text-[var(--color-text)]">💰 For Sale</option>
                    <option value="rent" className="bg-[var(--color-surface)] text-[var(--color-text)]">🔑 For Rent</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-5 h-5 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Write a detailed description about the property..."
                className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            {/* Price & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                  Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  placeholder="e.g. 5000000"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Status</label>
                <div className="relative">
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
                  >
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

          {/* Location Section */}
          <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 space-y-5">
            <h2 className="text-lg font-semibold text-[var(--color-text)] flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-green-500/10 flex items-center justify-center text-sm">2</span>
              Location & Address
            </h2>

            {/* Address Field */}
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                placeholder="e.g. 123 Main Street, City, State, PIN"
                className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                Type address manually or it will auto-fill when you pin on map
              </p>
            </div>

            {/* Interactive Map Picker */}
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
              files={files}
              setFiles={setFiles}
              previews={previews}
              setPreviews={setPreviews}
            />
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/properties')}
              className="flex-1 py-3.5 rounded-xl border border-white/10 text-[var(--color-text)] hover:bg-white/5 font-medium transition-colors"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-600/25 disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating...
                </span>
              ) : (
                '✨ Create Property'
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default AddProperty;