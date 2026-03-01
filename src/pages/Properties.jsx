// frontend/src/pages/Properties.jsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import PropertyCard from '../components/PropertyCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import BackButton from '../components/BackButton';
import { propertyAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { HiOutlineSearch } from 'react-icons/hi';
import toast from 'react-hot-toast';

const Properties = () => {
  const [searchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [bookmarked, setBookmarked] = useState([]);
  const { isAuthenticated } = useAuth();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || 'all',
    category: searchParams.get('category') || 'all',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: parseInt(searchParams.get('page')) || 1
  });

  useEffect(() => {
    fetchProperties();
  }, [filters]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 12 };
      if (filters.search) params.search = filters.search;
      if (filters.type !== 'all') params.type = filters.type;
      if (filters.category !== 'all') params.category = filters.category;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.sort) params.sort = filters.sort;

      const res = await propertyAPI.getAll(params);
      setProperties(res.data.data);
      setPagination(res.data.pagination);

      if (isAuthenticated) {
        try {
          const bRes = await propertyAPI.getBookmarks();
          setBookmarked(bRes.data.data.map((p) => p.id));
        } catch (e) {
          /* ignore */
        }
      }
    } catch (error) {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleBookmark = async (propertyId) => {
    if (!isAuthenticated) {
      toast.error('Please login to bookmark');
      return;
    }
    try {
      const res = await propertyAPI.toggleBookmark(propertyId);
      if (res.data.bookmarked) {
        setBookmarked((prev) => [...prev, propertyId]);
      } else {
        setBookmarked((prev) => prev.filter((id) => id !== propertyId));
      }
    } catch (error) {
      toast.error('Failed to bookmark');
    }
  };

  return (
    <div className="page-transition max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <BackButton to="/" label="Back to Home" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">
          All Properties
        </h1>
        <p className="text-[var(--color-text-secondary)]">
          {pagination.total || 0} properties found
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-[var(--color-surface)] rounded-2xl p-4 mb-8 border border-white/10"
      >
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-secondary)]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search properties..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Type - FIXED */}
          <div className="relative">
            <select
              value={filters.type}
              onChange={(e) => updateFilter('type', e.target.value)}
              className="py-2.5 pl-4 pr-10 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
            >
              <option value="all" className="bg-[var(--color-surface)] text-[var(--color-text)]">All Types</option>
              <option value="flat" className="bg-[var(--color-surface)] text-[var(--color-text)]">Flat</option>
              <option value="bungalow" className="bg-[var(--color-surface)] text-[var(--color-text)]">Bungalow</option>
              <option value="land" className="bg-[var(--color-surface)] text-[var(--color-text)]">Land</option>
              <option value="shop" className="bg-[var(--color-surface)] text-[var(--color-text)]">Shop</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Category - FIXED */}
          <div className="relative">
            <select
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="py-2.5 pl-4 pr-10 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
            >
              <option value="all" className="bg-[var(--color-surface)] text-[var(--color-text)]">Buy & Rent</option>
              <option value="sale" className="bg-[var(--color-surface)] text-[var(--color-text)]">Buy</option>
              <option value="rent" className="bg-[var(--color-surface)] text-[var(--color-text)]">Rent</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Sort - FIXED */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="py-2.5 pl-4 pr-10 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
            >
              <option value="newest" className="bg-[var(--color-surface)] text-[var(--color-text)]">Newest First</option>
              <option value="oldest" className="bg-[var(--color-surface)] text-[var(--color-text)]">Oldest First</option>
              <option value="price_low" className="bg-[var(--color-surface)] text-[var(--color-text)]">Price: Low → High</option>
              <option value="price_high" className="bg-[var(--color-surface)] text-[var(--color-text)]">Price: High → Low</option>
              <option value="popular" className="bg-[var(--color-surface)] text-[var(--color-text)]">Most Popular</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Price Range */}
        <div className="flex flex-wrap gap-3 mt-3">
          <input
            type="number"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            placeholder="Min Price (₹)"
            className="w-40 px-4 py-2.5 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500"
          />
          <input
            type="number"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            placeholder="Max Price (₹)"
            className="w-40 px-4 py-2.5 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500"
          />
        </div>
      </motion.div>

      {/* Results */}
      {loading ? (
        <LoadingSkeleton />
      ) : properties.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-xl text-[var(--color-text)] font-semibold mb-2">
            No properties found
          </p>
          <p className="text-[var(--color-text-secondary)]">
            Try adjusting your filters
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {properties.map((property, index) => (
              <PropertyCard
                key={property.id}
                property={property}
                index={index}
                onBookmark={handleBookmark}
                isBookmarked={bookmarked.includes(property.id)}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center mt-10 gap-2">
              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: i + 1 }))
                  }
                  className={`w-10 h-10 rounded-xl font-medium transition-all ${
                    filters.page === i + 1
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Properties;