// frontend/src/components/SearchBar.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineSearch, HiOutlineLocationMarker } from 'react-icons/hi';

const SearchBar = ({ onSearch }) => {
  const [filters, setFilters] = useState({
    search: '',
    type: 'all',
    category: 'all',
    minPrice: '',
    maxPrice: ''
  });

  const [showPrice, setShowPrice] = useState(false);

  const handleChange = (e) => {
    const updated = { ...filters, [e.target.name]: e.target.value };
    setFilters(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(filters);
    }
  };

  // Also trigger search on select change
  const handleSelectChange = (e) => {
    const updated = { ...filters, [e.target.name]: e.target.value };
    setFilters(updated);
    // Auto search when dropdown changes
    if (onSearch) {
      onSearch(updated);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="glass rounded-2xl p-4 md:p-6 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {/* Location Search */}
          <div className="md:col-span-2 relative">
            <HiOutlineLocationMarker className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Search location, property name..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-all"
            />
          </div>

          {/* Type Dropdown */}
          <div className="relative">
            <select
              name="type"
              value={filters.type}
              onChange={handleSelectChange}
              className="w-full py-3 px-4 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-blue-400 appearance-none cursor-pointer"
              style={{ colorScheme: 'dark' }}
            >
              <option value="all" style={{ background: '#1e293b', color: '#fff' }}>All Types</option>
              <option value="flat" style={{ background: '#1e293b', color: '#fff' }}>Flat</option>
              <option value="bungalow" style={{ background: '#1e293b', color: '#fff' }}>Bungalow</option>
              <option value="land" style={{ background: '#1e293b', color: '#fff' }}>Land</option>
              <option value="shop" style={{ background: '#1e293b', color: '#fff' }}>Shop / Store</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="relative">
            <select
              name="category"
              value={filters.category}
              onChange={handleSelectChange}
              className="w-full py-3 px-4 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-blue-400 appearance-none cursor-pointer"
              style={{ colorScheme: 'dark' }}
            >
              <option value="all" style={{ background: '#1e293b', color: '#fff' }}>Buy & Rent</option>
              <option value="sale" style={{ background: '#1e293b', color: '#fff' }}>Buy (Sale)</option>
              <option value="rent" style={{ background: '#1e293b', color: '#fff' }}>Rent</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Search Button */}
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(59,130,246,0.5)' }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-600/30 transition-all"
          >
            <HiOutlineSearch className="w-5 h-5" />
            Search
          </motion.button>
        </div>

        {/* Price Range Toggle */}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowPrice(!showPrice)}
            className="text-xs text-blue-300 hover:text-blue-200 transition-colors"
          >
            {showPrice ? '▲ Hide Price Range' : '▼ Set Price Range'}
          </button>

          {showPrice && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex gap-3 mt-2"
            >
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handleChange}
                placeholder="Min Price (₹)"
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 text-sm"
              />
              <span className="text-white self-center">—</span>
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handleChange}
                placeholder="Max Price (₹)"
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 text-sm"
              />
            </motion.div>
          )}
        </div>
      </div>
    </form>
  );
};

export default SearchBar;