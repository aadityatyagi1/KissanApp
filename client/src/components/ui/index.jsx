import { X } from "lucide-react";

export const Loader = () => (
  <div className="flex justify-center p-10" role="status" aria-label="Loading">
    <div className="h-8 w-8 border-4 border-leaf-100 border-t-leaf-600 rounded-full animate-spin" />
  </div>
);
export const ErrorBox = ({ message }) =>
  message ? <div role="alert" className="bg-red-50 text-red-700 p-3 rounded text-sm">{message}</div> : null;

export const EmptyState = ({ title, hint, action }) => (
  <div className="text-center p-10 border-2 border-dashed rounded-xl text-gray-500">
    <p className="font-semibold">{title}</p>
    {hint && <p className="text-sm mt-1">{hint}</p>}
    {action && <div className="mt-3">{action}</div>}
  </div>
);

export const Modal = ({ open, onClose, title, children }) =>
  !open ? null : (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-auto p-5">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );