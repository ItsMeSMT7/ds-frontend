// frontend/src/components/MediaUploader.jsx
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlinePhotograph, HiOutlineX, HiOutlineFilm, HiOutlinePlus } from 'react-icons/hi';

const MediaUploader = ({ files, setFiles, previews, setPreviews, existingMedia = [], onRemoveExisting }) => {
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    const newFiles = [];
    const newPreviews = [];

    selectedFiles.forEach((file) => {
      // Validate file size (50MB max)
      if (file.size > 50 * 1024 * 1024) {
        alert(`File "${file.name}" is too large. Max 50MB allowed.`);
        return;
      }

      const isVideo = file.type.startsWith('video');
      const isImage = file.type.startsWith('image');

      if (!isVideo && !isImage) {
        alert(`File "${file.name}" is not a valid image or video.`);
        return;
      }

      newFiles.push(file);

      if (isImage) {
        const reader = new FileReader();
        reader.onload = () => {
          newPreviews.push({
            url: reader.result,
            type: 'image',
            name: file.name
          });
          if (newPreviews.length === newFiles.length) {
            setPreviews((prev) => [...prev, ...newPreviews]);
          }
        };
        reader.readAsDataURL(file);
      } else {
        newPreviews.push({
          url: URL.createObjectURL(file),
          type: 'video',
          name: file.name
        });
        if (newPreviews.length === newFiles.length) {
          setPreviews((prev) => [...prev, ...newPreviews]);
        }
      }
    });

    setFiles((prev) => [...prev, ...newFiles]);

    // Reset input so same file can be selected again
    e.target.value = '';
  };

  const removeNewFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const API_BASE = import.meta.env.VITE_API_URL || 'https://ds-backend-9lmj.onrender.com';

  return (
    <div>
      <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
        Images & Videos
      </label>

      {/* Existing Media */}
      {existingMedia.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-[var(--color-text-secondary)] mb-2">
            Current Media ({existingMedia.length} files)
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {existingMedia.map((media) => (
              <div
                key={media.id}
                className="relative group rounded-xl overflow-hidden border border-white/10 aspect-square"
              >
                {media.mediaType === 'video' ? (
                  <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                    <HiOutlineFilm className="w-6 h-6 text-gray-400" />
                  </div>
                ) : (
                  <img
                    src={`${API_BASE}${media.mediaUrl}`}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                )}
                <button
                  type="button"
                  onClick={() => onRemoveExisting(media.id)}
                  className="absolute top-1 right-1 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                >
                  <HiOutlineX className="w-3 h-3" />
                </button>
                <div className="absolute bottom-0 inset-x-0 bg-black/60 text-center py-0.5">
                  <span className="text-[10px] text-white uppercase">
                    {media.mediaType}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New File Previews */}
      {previews.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-[var(--color-text-secondary)] mb-2">
            New Files ({previews.length} selected)
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            <AnimatePresence>
              {previews.map((preview, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative group rounded-xl overflow-hidden border border-blue-500/30 aspect-square"
                >
                  {preview.type === 'video' ? (
                    <video
                      src={preview.url}
                      className="w-full h-full object-cover"
                      muted
                    />
                  ) : (
                    <img
                      src={preview.url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removeNewFile(idx)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <HiOutlineX className="w-3 h-3" />
                  </button>
                  <div className="absolute bottom-0 inset-x-0 bg-black/60 text-center py-0.5">
                    <span className="text-[10px] text-white uppercase">
                      {preview.type}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Upload Area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-white/20 rounded-2xl p-8 text-center hover:border-blue-500/50 transition-all cursor-pointer group hover:bg-blue-500/5"
      >
        <div className="flex flex-col items-center gap-2">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
            <HiOutlinePhotograph className="w-7 h-7 text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">
              Click to upload images or videos
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1">
              JPG, PNG, WebP, MP4, WebM • Max 50MB per file • Multiple files allowed
            </p>
          </div>
          <div className="flex items-center gap-1 mt-2 px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-500 text-xs font-medium">
            <HiOutlinePlus className="w-3.5 h-3.5" />
            Add Files
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/ogg"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Total Count */}
      {(existingMedia.length > 0 || previews.length > 0) && (
        <p className="text-xs text-[var(--color-text-secondary)] mt-2">
          Total: {existingMedia.length + previews.length} file(s)
        </p>
      )}
    </div>
  );
};

export default MediaUploader;