// frontend/src/pages/PropertyDetail.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { propertyAPI } from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import AuthModal from '../components/AuthModal';
import MediaCarousel from '../components/MediaCarousel';
import MapView from '../components/MapView';
import BackButton from '../components/BackButton';
import {
  HiOutlineLocationMarker,
  HiOutlinePhone,
  HiOutlineChat,
  HiOutlineShare,
  HiOutlineHeart,
  HiHeart,
  HiOutlineEye,
  HiOutlineCalendar
} from 'react-icons/hi';
import { FaWhatsapp } from 'react-icons/fa';
import toast from 'react-hot-toast';

const BROKER_PHONE = '919876543210';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    fetchProperty();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchProperty = async () => {
    try {
      const res = await propertyAPI.getById(id);
      setProperty(res.data.data);
    } catch (error) {
      toast.error('Property not found');
      navigate('/properties');
    } finally {
      setLoading(false);
    }
  };

  const handleChat = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    toast.success('Open the chat bubble at bottom-right to message the broker!');
  };

  const handleWhatsApp = () => {
    const message = `Hi, I'm interested in the property: ${property.name} (${property.address}). Price: ₹${property.price.toLocaleString()}`;
    window.open(`https://wa.me/${BROKER_PHONE}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleCall = () => {
    window.open(`tel:+${BROKER_PHONE}`);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: property.name,
          text: property.description?.substring(0, 100),
          url: window.location.href
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
    } catch {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await propertyAPI.toggleBookmark(property.id);
      setIsBookmarked(res.data.bookmarked);
      toast.success(res.data.message);
    } catch (error) {
      toast.error('Failed to bookmark');
    }
  };

  const formatPrice = (price) => {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(2)} Lakh`;
    return `₹${price.toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!property) return null;

  return (
    <div className="page-transition max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <BackButton to="/properties" label="Back to Properties" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Photo/Video Carousel */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <MediaCarousel media={property.media || []} />
          </motion.div>

          {/* Property Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text)] mb-2">
                  {property.name}
                </h1>
                <div className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
                  <HiOutlineLocationMarker className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{property.address}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <motion.button whileTap={{ scale: 0.85 }} onClick={handleBookmark}
                  className="p-2.5 rounded-xl hover:bg-white/10 transition-colors">
                  {isBookmarked
                    ? <HiHeart className="w-6 h-6 text-red-500" />
                    : <HiOutlineHeart className="w-6 h-6 text-[var(--color-text-secondary)]" />}
                </motion.button>
                <motion.button whileTap={{ scale: 0.85 }} onClick={handleShare}
                  className="p-2.5 rounded-xl hover:bg-white/10 transition-colors">
                  <HiOutlineShare className="w-6 h-6 text-[var(--color-text-secondary)]" />
                </motion.button>
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-6">
              <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${
                property.category === 'sale' ? 'bg-blue-500/10 text-blue-500' : 'bg-green-500/10 text-green-500'
              }`}>
                {property.category === 'sale' ? 'For Sale' : 'For Rent'}
              </span>
              <StatusBadge status={property.status} />
              <span className="px-4 py-1.5 rounded-full text-sm font-semibold bg-orange-500/10 text-orange-500 capitalize">
                {property.type}
              </span>
              <span className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-white/5 text-[var(--color-text-secondary)]">
                <HiOutlineEye className="w-4 h-4" /> {property.views} views
              </span>
              <span className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-white/5 text-[var(--color-text-secondary)]">
                <HiOutlineCalendar className="w-4 h-4" />
                {new Date(property.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })}
              </span>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[var(--color-text)] mb-3">About this Property</h3>
              <p className="text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-wrap">
                {property.description}
              </p>
            </div>

            {/* Interactive Map View */}
            {property.latitude && property.longitude && (
              <MapView
                latitude={property.latitude}
                longitude={property.longitude}
                name={property.name}
                address={property.address}
              />
            )}
          </motion.div>
        </div>

        {/* Right Column - Price & Contact */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[var(--color-surface)] rounded-2xl p-6 border border-white/10 lg:sticky lg:top-24"
          >
            <div className="text-center mb-6 pb-6 border-b border-white/10">
              <p className="text-sm text-[var(--color-text-secondary)] mb-1">Price</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">
                {formatPrice(property.price)}
              </p>
              {property.category === 'rent' && (
                <p className="text-sm text-[var(--color-text-secondary)] mt-1">per month</p>
              )}
            </div>

            <div className="space-y-3 mb-6">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={handleChat}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-600/25">
                <HiOutlineChat className="w-5 h-5" /> Chat with Broker
              </motion.button>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={handleWhatsApp}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 shadow-lg shadow-green-600/20">
                <FaWhatsapp className="w-5 h-5" /> WhatsApp
              </motion.button>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={handleCall}
                className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-blue-600 text-blue-600 rounded-xl font-semibold hover:bg-blue-600 hover:text-white transition-all">
                <HiOutlinePhone className="w-5 h-5" /> Call Now
              </motion.button>
            </div>

            <div className="pt-6 border-t border-white/10">
              <h4 className="font-semibold text-[var(--color-text)] mb-4">Property Details</h4>
              <div className="space-y-3">
                {[
                  { label: 'Type', value: property.type },
                  { label: 'Category', value: property.category === 'sale' ? 'For Sale' : 'For Rent' },
                  { label: 'Status', value: property.status.replace('_', ' ') },
                  { label: 'Photos', value: `${property.media?.filter(m => m.mediaType === 'image').length || 0}` },
                  { label: 'Videos', value: `${property.media?.filter(m => m.mediaType === 'video').length || 0}` },
                  { label: 'Listed', value: new Date(property.createdAt).toLocaleDateString('en-IN') }
                ].map((item) => (
                  <div key={item.label} className="flex justify-between items-center">
                    <span className="text-sm text-[var(--color-text-secondary)]">{item.label}</span>
                    <span className="text-sm font-medium text-[var(--color-text)] capitalize">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
};

export default PropertyDetail;