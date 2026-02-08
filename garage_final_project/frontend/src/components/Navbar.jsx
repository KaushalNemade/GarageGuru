import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Toast from './Toast';

const Navbar = ({ title }) => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-indigo-900 text-white shadow-lg relative z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-2">
                        <div className="flex items-center text-3xl font-extrabold tracking-wider cursor-pointer drop-shadow-[0_2px_2px_rgba(0,0,0,0.3)]" onClick={() => navigate('/')}>
                            {/* Text Logo: White & Blue */}
                            <span className="text-white" style={{ textShadow: '2px 2px 0px rgba(0,0,0,0.2)' }}>Garage</span>
                            <span className="text-blue-400" style={{ textShadow: '2px 2px 0px rgba(0,0,0,0.2)' }}>Guru</span>
                        </div>
                        {title && <span className="text-indigo-300 text-sm ml-4 border-l pl-4 border-indigo-700 hidden md:block">{title}</span>}
                    </div>
                    <div className="flex items-center space-x-4">
                        {user ? (
                            <div className="relative">
                                <button
                                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                                    className="flex items-center space-x-2 focus:outline-none hover:bg-indigo-800 p-2 rounded-lg transition"
                                >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-fuchsia-500 to-cyan-500 flex items-center justify-center font-bold text-white uppercase text-sm shadow-md">
                                        {user.name ? user.name.charAt(0) : 'U'}
                                    </div>
                                    <span className="text-gray-200 hidden md:block font-medium">{user.name}</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {showProfileMenu && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                                        <button
                                            onClick={() => { setShowEditModal(true); setShowProfileMenu(false); }}
                                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                        >
                                            Edit Profile
                                        </button>
                                        <button
                                            onClick={handleLogout}
                                            className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button onClick={() => navigate('/login')} className="text-gray-300 hover:text-white">Login</button>
                        )}
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {showEditModal && <EditProfileModal user={user} onClose={() => setShowEditModal(false)} />}
        </nav>
    );
};

// Internal Modal Component
import { useState as useLocalState } from 'react';
import axios from 'axios';

const EditProfileModal = ({ user, onClose }) => {
    const { updateProfile } = useContext(AuthContext);
    const [formData, setFormData] = useLocalState({
        name: '',
        phone: '',
        password: ''
    });
    const [loading, setLoading] = useLocalState(false);

    // Role specific data
    const [garage, setGarage] = useState(null);
    const [vehicles, setVehicles] = useState([]);

    // Toast State
    const [toast, setToast] = useState({ message: '', type: '', visible: false });
    const showToast = (message, type = 'success') => {
        setToast({ message, type, visible: true });
    };
    const [newVehicle, setNewVehicle] = useState({ brand: '', model: '', registrationNumber: '', vehicleType: 'CAR' });
    const [showAddVehicle, setShowAddVehicle] = useState(false);

    // Sync formData with user prop whenever it changes
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                phone: user.phone || ''
            }));

            if (user.role === 'GARAGE_OWNER') fetchGarageDetails();
            if (user.role === 'CUSTOMER') fetchVehicles();
        }
    }, [user]);

    const fetchGarageDetails = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/garage/my-garage/${user.email}`);
            if (res.data) setGarage(res.data);
        } catch (e) { console.error("Garage fetch failed", e); }
    };

    const fetchVehicles = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/customer/vehicles/${user.email}`);
            setVehicles(res.data);
        } catch (e) { console.error("Vehicles fetch failed", e); }
    };

    const handleAddVehicle = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/customer/vehicles', { ...newVehicle, ownerEmail: user.email });
            alert("Vehicle Added!");
            setNewVehicle({ brand: '', model: '', registrationNumber: '', vehicleType: 'CAR' });
            setShowAddVehicle(false);
            fetchVehicles();
        } catch (e) {
            console.error(e);
            alert("Failed to add vehicle");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await updateProfile(user.email, formData);

            // But User said "inside it show information of the owner and garage".
            // Displaying is done.

            showToast("Profile Updated Successfully!", "success");
            setTimeout(() => onClose(), 2000); // Delay close to show toast
        } catch (error) {
            console.error(error);
            showToast("Failed to update profile.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] transition-opacity duration-300 overflow-y-auto py-10">
            <div className={`bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl mx-4 transform transition-all duration-300 scale-100 opacity-100`}>
                <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">My Profile</h3>
                        <p className="text-sm text-gray-500">Manage your account & details</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Col: Personal Info */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <h4 className="font-bold text-lg text-indigo-900 border-b pb-2">Personal Info</h4>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                            <input
                                type="text"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent outline-none transition"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                            <input
                                type="text"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent outline-none transition"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Password <span className="text-gray-400 font-normal">(Optional)</span></label>
                            <input
                                type="password"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent outline-none transition"
                                placeholder="Change password"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow hover:bg-indigo-700 transition disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Update Personal Info'}
                        </button>
                    </form>

                    {/* Right Col: Role Specific */}
                    <div className="space-y-5 border-l pl-8 border-gray-100">
                        {user.role === 'GARAGE_OWNER' && (
                            <>
                                <h4 className="font-bold text-lg text-indigo-900 border-b pb-2">Garage Details</h4>
                                {garage ? (
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold">Garage Name</p>
                                            <p className="font-bold text-lg">{garage.garageName}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold">Address</p>
                                            <p className="text-gray-700">{garage.address}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold">Helpline</p>
                                            <p className="text-gray-700">{garage.phone}</p>
                                        </div>
                                        <div className="pt-4">
                                            <a href="/garage" className="text-indigo-600 font-bold hover:underline text-sm">Manage Garage & Services &rarr;</a>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-10">
                                        <p className="text-gray-500 mb-4">You haven't registered a garage yet.</p>
                                        <a href="/garage" className="inline-block px-4 py-2 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600">Register Garage Now</a>
                                    </div>
                                )}
                            </>
                        )}

                        {user.role === 'CUSTOMER' && (
                            <div className="text-center py-10 bg-gray-50 rounded-xl">
                                <p className="text-indigo-900 font-bold mb-2">My Vehicles</p>
                                <p className="text-sm text-gray-500 mb-4">Manage your fleet in the Dashboard.</p>
                                <a href="/customer" className="text-indigo-600 hover:underline text-sm font-bold">Go to Dashboard &rarr;</a>
                            </div>
                        )}

                        {user.role === 'ADMIN' && (
                            <div className="text-center py-10 bg-gray-50 rounded-xl">
                                <p className="text-indigo-900 font-bold mb-2">Admin Dashboard</p>
                                <a href="/admin" className="text-indigo-600 hover:underline text-sm">Go to Dashboard &rarr;</a>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {toast.visible && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, visible: false })}
                />
            )}
        </div>
    );
};

export default Navbar;
