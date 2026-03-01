// frontend/src/components/StatusBadge.jsx
const StatusBadge = ({ status }) => {
  const config = {
    available: { bg: 'bg-green-500/20', text: 'text-green-500', label: 'Available' },
    sold: { bg: 'bg-red-500/20', text: 'text-red-500', label: 'Sold' },
    rented: { bg: 'bg-yellow-500/20', text: 'text-yellow-500', label: 'Rented' },
    on_hold: { bg: 'bg-purple-500/20', text: 'text-purple-500', label: 'On Hold' }
  };

  const { bg, text, label } = config[status] || config.available;

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${bg} ${text} backdrop-blur-sm`}>
      {label}
    </span>
  );
};

export default StatusBadge;