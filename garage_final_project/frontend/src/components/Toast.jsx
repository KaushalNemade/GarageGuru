import { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 4000);

        return () => clearTimeout(timer);
    }, [onClose]);

    // Icon Styles
    const icons = {
        success: (
            <div className="w-8 h-8 flex items-center justify-center bg-green-100 rounded-full mr-3">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
        ),
        error: (
            <div className="w-8 h-8 flex items-center justify-center bg-red-100 rounded-full mr-3">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </div>
        ),
        info: (
            <div className="w-8 h-8 flex items-center justify-center bg-blue-100 rounded-full mr-3">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
        )
    };

    return (
        <div className={`fixed top-5 right-5 z-[200] flex items-center p-4 min-w-[300px] max-w-sm bg-white rounded-xl shadow-2xl border-l-4 transform transition-all duration-500 animate-slide-in-right ${type === 'error' ? 'border-red-500' : type === 'info' ? 'border-blue-500' : 'border-green-500'
            }`}>
            {icons[type] || icons.success}
            <div className="flex-1">
                <p className="font-bold text-gray-800 text-sm">{message}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 ml-3 transition">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>

            {/* Animation Check */}
            <style>{`
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                .animate-slide-in-right {
                    animation: slideInRight 0.4s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default Toast;
