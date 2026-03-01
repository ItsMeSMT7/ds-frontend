// frontend/src/pages/Home.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import HeroSection from '../components/HeroSection';
import PropertyCard from '../components/PropertyCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { propertyAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Home = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [bookmarked, setBookmarked] = useState([]);
  const [activeFilter, setActiveFilter] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [featuredRes, allRes] = await Promise.all([
        propertyAPI.getFeatured(),
        propertyAPI.getAll({ limit: 12, sort: 'newest' })
      ]);
      setFeaturedProperties(featuredRes.data.data);
      setFilteredProperties(allRes.data.data);

      if (isAuthenticated) {
        try {
          const bookmarkRes = await propertyAPI.getBookmarks();
          setBookmarked(bookmarkRes.data.data.map((p) => p.id));
        } catch (e) {
          /* ignore */
        }
      }
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
    }
  };

  // This handler is called from the Hero SearchBar
  const handleSearch = async (filters) => {
    // Check if any filter is actually applied
    const hasFilter =
      filters.search ||
      (filters.type && filters.type !== 'all') ||
      (filters.category && filters.category !== 'all') ||
      filters.minPrice ||
      filters.maxPrice;

    if (!hasFilter) {
      // No filter applied, just scroll to properties
      const section = document.getElementById('properties-section');
      if (section) section.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setActiveFilter(true);
    setFilterLoading(true);

    try {
      const params = { limit: 50 };
      if (filters.search) params.search = filters.search;
      if (filters.type && filters.type !== 'all') params.type = filters.type;
      if (filters.category && filters.category !== 'all')
        params.category = filters.category;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;

      const res = await propertyAPI.getAll(params);
      setFilteredProperties(res.data.data);

      // Scroll down to results
      setTimeout(() => {
        const section = document.getElementById('properties-section');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
      }, 100);

      if (res.data.data.length === 0) {
        toast('No properties found matching your criteria', {
          icon: '🔍'
        });
      } else {
        toast.success(`Found ${res.data.data.length} properties`);
      }
    } catch (error) {
      toast.error('Search failed. Please try again.');
    } finally {
      setFilterLoading(false);
    }
  };

  const clearFilter = async () => {
    setActiveFilter(false);
    setFilterLoading(true);
    try {
      const res = await propertyAPI.getAll({ limit: 12, sort: 'newest' });
      setFilteredProperties(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setFilterLoading(false);
    }
  };

  const handleBookmark = async (propertyId) => {
    if (!isAuthenticated) {
      toast.error('Please login to bookmark properties');
      return;
    }
    try {
      const res = await propertyAPI.toggleBookmark(propertyId);
      if (res.data.bookmarked) {
        setBookmarked((prev) => [...prev, propertyId]);
        toast.success('Property bookmarked!');
      } else {
        setBookmarked((prev) => prev.filter((id) => id !== propertyId));
        toast.success('Bookmark removed');
      }
    } catch (error) {
      toast.error('Failed to bookmark');
    }
  };

  return (
    <div className="page-transition">
      {/* Hero with Search */}
      <HeroSection onSearch={handleSearch} />

      {/* Featured Properties */}
      {!activeFilter && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-text)] mb-3">
              Featured Properties
            </h2>
            <p className="text-[var(--color-text-secondary)] max-w-2xl mx-auto">
              Handpicked properties that match your lifestyle and budget
            </p>
          </motion.div>

          {loading ? (
            <LoadingSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProperties.map((property, index) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  index={index}
                  onBookmark={handleBookmark}
                  isBookmarked={bookmarked.includes(property.id)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Filtered / Latest Properties */}
      <section
        id="properties-section"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8"
        >
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-text)] mb-1">
              {activeFilter ? 'Search Results' : 'Latest Properties'}
            </h2>
            <p className="text-[var(--color-text-secondary)]">
              {activeFilter
                ? `${filteredProperties.length} properties found`
                : 'Browse our latest listings'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeFilter && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.95 }}
                onClick={clearFilter}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
              >
                ✕ Clear Filter
              </motion.button>
            )}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/properties')}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition-colors"
            >
              View All →
            </motion.button>
          </div>
        </motion.div>

        {loading || filterLoading ? (
          <LoadingSkeleton />
        ) : filteredProperties.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏠</div>
            <p className="text-xl text-[var(--color-text)] font-semibold mb-2">
              No properties found
            </p>
            <p className="text-[var(--color-text-secondary)] mb-6">
              Try adjusting your search filters
            </p>
            {activeFilter && (
              <button
                onClick={clearFilter}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
              >
                Show All Properties
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProperties.map((property, index) => (
              <PropertyCard
                key={property.id}
                property={property}
                index={index}
                onBookmark={handleBookmark}
                isBookmarked={bookmarked.includes(property.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;