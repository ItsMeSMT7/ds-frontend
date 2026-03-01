// frontend/src/components/PropertyCard.jsx
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiOutlineLocationMarker, HiOutlineHeart, HiHeart } from 'react-icons/hi';
import StatusBadge from './StatusBadge';

const API_BASE = import.meta.env.VITE_API_URL || 'https://ds-backend-9lmj.onrender.com';

const PropertyCard = ({ property, index = 0, onBookmark, isBookmarked }) => {
  const mainImage = property.media?.[0]?.mediaUrl
    ? `${API_BASE}${property.media[0].mediaUrl}`
    : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=80';

  const formatPrice = (price) => {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L`;
    return `₹${price.toLocaleString('en-IN')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group relative bg-[var(--color-surface)] rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-white/10"
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={mainImage}
          alt={property.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${
            property.category === 'sale' ? 'bg-blue-600' : 'bg-green-600'
          }`}>
            {property.category === 'sale' ? 'For Sale' : 'For Rent'}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          <StatusBadge status={property.status} />
        </div>

        {/* Bookmark Button */}
        {onBookmark && (
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onBookmark(property.id);
            }}
            className="absolute bottom-3 right-3 p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/40 transition-colors"
          >
            {isBookmarked ? (
              <HiHeart className="w-5 h-5 text-red-500" />
            ) : (
              <HiOutlineHeart className="w-5 h-5 text-white" />
            )}
          </motion.button>
        )}

        {/* Price */}
        <div className="absolute bottom-3 left-3">
          <span className="text-white font-bold text-lg">
            {formatPrice(property.price)}
            {property.category === 'rent' && <span className="text-sm font-normal">/month</span>}
          </span>
        </div>
      </div>

      {/* Content */}
      <Link to={`/property/${property.id}`}>
        <div className="p-4">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-1 line-clamp-1 group-hover:text-blue-500 transition-colors">
            {property.name}
          </h3>

          <div className="flex items-center gap-1 mb-2">
            <HiOutlineLocationMarker className="w-4 h-4 text-[var(--color-text-secondary)] flex-shrink-0" />
            <span className="text-sm text-[var(--color-text-secondary)] line-clamp-1">
              {property.address}
            </span>
          </div>

          <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2 mb-3">
            {property.description}
          </p>

          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <span className="text-xs font-medium px-2 py-1 rounded-lg bg-blue-500/10 text-blue-500 capitalize">
              {property.type}
            </span>
            <span className="text-xs text-[var(--color-text-secondary)]">
              {property.views || 0} views
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PropertyCard;