import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface AdminModalProps {
  children: React.ReactNode;
  onClose?: () => void;
  align?: 'center' | 'top';
  ariaLabel?: string;
}

/**
 * Renders admin dialogs directly on document.body via a React portal so they
 * always cover the full browser viewport regardless of ancestor transforms,
 * overflow rules, or stacking contexts.
 */
export const AdminModal: React.FC<AdminModalProps> = ({
  children,
  onClose,
  align = 'center',
  ariaLabel,
}) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && onClose) {
      onClose();
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] bg-black/65 backdrop-blur-[2px] flex justify-center p-3 sm:p-6 overflow-y-auto ${
        align === 'top' ? 'items-start' : 'items-center'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onMouseDown={handleBackdropClick}
    >
      {children}
    </div>,
    document.body,
  );
};
