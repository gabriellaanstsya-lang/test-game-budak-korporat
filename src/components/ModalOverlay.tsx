import React from 'react';

interface ModalOverlayProps {
  title: string | null;
  wide?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const ModalOverlay: React.FC<ModalOverlayProps> = ({ title, wide, onClose, children }) => {
  if (!title) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09070c]/72 p-3 sm:p-4 backdrop-blur-[3px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`max-h-[90vh] ${
          wide ? 'w-[min(880px,96vw)]' : 'w-[min(700px,95vw)]'
        } overflow-y-auto rounded-[14px] border border-[#d6c29d]/42 bg-[#241e1c]/94 p-4 text-[#f6ede0] shadow-[0_24px_64px_rgba(12,8,7,0.72)] backdrop-blur-[8px]`}
      >
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
          <h2 className="m-0 text-[15px] font-semibold tracking-tight text-[#f5d58e]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-[8px] border border-[#d6c29d]/30 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#ede1ce] transition hover:border-[#f5d58e]/65 hover:bg-white/10 hover:text-white"
          >
            Tutup [ESC]
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};
