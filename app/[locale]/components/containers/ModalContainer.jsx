"use client";

import { AnimatePresence, motion } from "framer-motion";
import { IoMdClose } from "react-icons/io";

export default function ModalContainer({
  isOpen,
  onClose,
  title,
  maxWidth = "max-w-2xl",
  onSubmit,
  submitText,
  loading = false,
  disabled = false,
  showClose = true,
  children,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 px-3 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "modal-title" : undefined}
            className={`relative max-h-[90vh] rounded-md w-full overflow-y-auto overflow-x-hidden  p-5 shadow-2xl ${maxWidth}`}
            style={{
              background:
                "linear-gradient(180deg, #76481b 0%, #6b4114 30%, #58340f 70%, #3d2309 100%)",
            }}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              {title && (
                <h2 id="modal-title" className="text-xl font-bold text-cream">
                  {title}
                </h2>
              )}
              {showClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="ml-auto text-xl text-cream duration-300 hover:rotate-90 cursor-pointer"
                >
                  <IoMdClose />
                </button>
              )}
            </div>

            {children}

            {onSubmit && submitText && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={disabled || loading}
                  className="py-3 bg-primary-bg/70 px-6 rounded-sm text-sm font-bold uppercase text-cream transition-colors hover:bg-primary-bg disabled:cursor-wait disabled:opacity-70"
                >
                  {loading ? "Saving..." : submitText}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
