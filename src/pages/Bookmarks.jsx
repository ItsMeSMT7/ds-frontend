// frontend/src/pages/Bookmarks.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import PropertyCard from '../components/PropertyCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import BackButton from '../components/BackButton';
import { propertyAPI } from '../api/axios';
import { HiOutlineBookmark } from 'react-icons/hi';
import toast from 'react-hot-toast';

const Bookmarks = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const res = await propertyAPI.getBookmarks();
      setProperties(res.data.data);
    } catch (error) {
      console.error('Failed to fetch bookmarks');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveBookmark = async (propertyId) => {
    try {
      await propertyAPI.toggleBookmark(propertyId);
      setProperties((prev) => prev.filter((p) => p.id !== propertyId));
      toast.success('Bookmark removed');
    } catch (error) {
      toast.error('Failed to remove bookmark');
    }
  };

  return (
    <div className="page-transition max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <BackButton to="/" label="Back to Home" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-[var(--color-text)]">
          My Bookmarks
        </h1>
        <p className="text-[var(--color-text-secondary)]">
          {properties.length} saved properties
        </p>
      </motion.div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : properties.length === 0 ? (
        <div className="text-center py-20">
          <HiOutlineBookmark className="w-16 h-16 text-[var(--color-text-secondary)] mx-auto mb-4" />
          <p className="text-xl font-semibold text-[var(--color-text)] mb-2">
            No bookmarked properties yet
          </p>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Start browsing and save your favorite properties!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {properties.map((property, index) => (
            <PropertyCard
              key={property.id}
              property={property}
              index={index}
              onBookmark={handleRemoveBookmark}
              isBookmarked={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;