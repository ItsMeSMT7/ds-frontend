// frontend/src/components/Footer.jsx
import { Link } from 'react-router-dom';
import { HiOutlinePhone, HiOutlineMail, HiOutlineLocationMarker } from 'react-icons/hi';

const Footer = () => {
  return (
    <footer className="bg-[var(--color-surface)] border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-orange-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">DS</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
                DS Real Estate
              </span>
            </div>
            <p className="text-[var(--color-text-secondary)] max-w-md mb-6">
              Your trusted partner in real estate. Find your dream property with ease.
              We offer the best properties for sale and rent across the country.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <HiOutlinePhone className="w-4 h-4" />
                <span>+91 8956397363</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <HiOutlineMail className="w-4 h-4" />
                <span>dattasabale2504@gmail.com</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <HiOutlineLocationMarker className="w-4 h-4" />
                <span>Pune, Maharashtra, India</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-[var(--color-text)] mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {['Home', 'Properties', 'About Us', 'Contact'].map((link) => (
                <li key={link}>
                  <Link
                    to={link === 'Home' ? '/' : `/${link.toLowerCase().replace(' ', '-')}`}
                    className="text-sm text-[var(--color-text-secondary)] hover:text-blue-500 transition-colors"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Property Types */}
          <div>
            <h3 className="font-semibold text-[var(--color-text)] mb-4">Property Types</h3>
            <ul className="space-y-2">
              {['Flats', 'Bungalows', 'Land', 'Shops'].map((type) => (
                <li key={type}>
                  <Link
                    to={`/properties?type=${type.toLowerCase()}`}
                    className="text-sm text-[var(--color-text-secondary)] hover:text-blue-500 transition-colors"
                  >
                    {type}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 text-center">
          <p className="text-sm text-[var(--color-text-secondary)]">
            © {new Date().getFullYear()} BrokerPro. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;