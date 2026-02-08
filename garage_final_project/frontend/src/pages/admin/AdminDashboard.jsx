import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import { AuthContext } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import ConfirmationModal from '../../components/ConfirmationModal';

const AdminDashboard = () => {
    const [view, setView] = useState('garages'); // 'garages' or 'customers'
    const [garages, setGarages] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    // UX State
    const [toast, setToast] = useState({ message: '', type: '', visible: false });
    const [deleteModal, setDeleteModal] = useState({ open: false, id: null, type: null }); // type: 'GARAGE' or 'CUSTOMER'

    const showToast = (message, type = 'success') => {
        setToast({ message, type, visible: true });
    };

    useEffect(() => {
        if (user?.email) {
            fetchGarages();
            fetchCustomers();
        }
    }, [user]);

    const fetchGarages = async () => {
        try {
            const res = await axios.get('http://localhost:8080/admin/garages');
            setGarages(res.data);
        } catch (error) {
            console.error("Error fetching garages", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const res = await axios.get('http://localhost:8080/admin/customers');
            setCustomers(res.data);
        } catch (error) {
            console.error("Error fetching customers", error);
        }
    };

    const filteredGarages = garages.filter(g =>
        g.garageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.ownerEmail.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Helper to clean backend error messages
    const cleanErrorMessage = (error) => {
        const msg = error.response?.data?.message || "An error occurred";
        // Remove "409 CONFLICT" or similar prefixes if present
        return msg.replace(/^\d{3}\s+[A-Z_]+\s+"(.*)"$/, '$1').replace(/^\d{3}\s+[A-Z_]+\s+/, '');
    };

    const confirmDelete = (id, type) => {
        setDeleteModal({ open: true, id, type });
    };

    const handleConfirmDelete = async () => {
        const { id, type } = deleteModal;
        if (!id) return;

        try {
            if (type === 'GARAGE') {
                await axios.delete(`http://localhost:8080/admin/garages/${id}`);
                showToast("Garage deleted successfully", "success");
                fetchGarages();
            } else if (type === 'CUSTOMER') {
                await axios.delete(`http://localhost:8080/admin/users/${id}`);
                showToast("Customer deleted successfully", "success");
                fetchCustomers();
            }
        } catch (error) {
            console.error("Delete failed", error);
            showToast(cleanErrorMessage(error), "error");
        } finally {
            setDeleteModal({ open: false, id: null, type: null });
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="Admin Dashboard" />
            <div className="max-w-7xl mx-auto px-4 py-8">

                {/* Hero / Welcome Section */}
                <div className="bg-gradient-to-r from-gray-900 to-gray-700 rounded-3xl p-8 mb-10 text-white shadow-xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
                    <div className="relative z-10">
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Admin Control Center</h1>
                        <p className="text-gray-300 text-lg opacity-90">Oversee platform activity and user management.</p>
                    </div>
                    {/* Decorative Elements */}
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white opacity-5 rounded-full blur-3xl"></div>
                </div>

                {/* Dashboard Tabs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                    <button
                        onClick={() => setView('garages')}
                        className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${view === 'garages'
                            ? 'border-gray-800 bg-white ring-4 ring-gray-100 shadow-xl'
                            : 'border-white bg-white hover:border-gray-200 shadow-md text-gray-600'
                            }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${view === 'garages' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-800 group-hover:bg-gray-200'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m8-2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${view === 'garages' ? 'text-gray-900' : 'text-gray-800'}`}>Manage Garages</h3>
                        <p className="text-sm text-gray-500">Monitor & remove registered workshops</p>
                    </button>

                    <button
                        onClick={() => setView('customers')}
                        className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${view === 'customers'
                            ? 'border-gray-800 bg-white ring-4 ring-gray-100 shadow-xl'
                            : 'border-white bg-white hover:border-gray-200 shadow-md text-gray-600'
                            }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${view === 'customers' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-800 group-hover:bg-gray-200'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${view === 'customers' ? 'text-gray-900' : 'text-gray-800'}`}>Manage Customers</h3>
                        <p className="text-sm text-gray-500">View & delete user accounts</p>
                    </button>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder={view === 'garages' ? "Search Garages (Name, Owner Email)..." : "Search Customers (Name, Email)..."}
                        className="w-full md:w-1/2 border p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Garage List */}
                {view === 'garages' && (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                            <h3 className="text-xl font-bold text-gray-800">Registered Garages</h3>
                        </div>
                        {garages.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">No garages found.</div>
                        ) : (
                            <table className="min-w-full text-left">
                                <thead className="bg-gray-100 uppercase text-xs font-semibold text-gray-600">
                                    <tr>
                                        <th className="px-6 py-3">ID</th>
                                        <th className="px-6 py-3">Name</th>
                                        <th className="px-6 py-3">Owner</th>
                                        <th className="px-6 py-3">Phone</th>
                                        <th className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredGarages.map((garage) => (
                                        <tr key={garage.garageId} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 font-medium text-gray-900">#{garage.garageId}</td>
                                            <td className="px-6 py-4 font-bold text-indigo-900">{garage.garageName}</td>
                                            <td className="px-6 py-4">{garage.ownerEmail}</td>
                                            <td className="px-6 py-4 text-gray-600">{garage.phone}</td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => confirmDelete(garage.garageId, 'GARAGE')}
                                                    className="text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg font-bold text-xs shadow-md transition"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* Customer List */}
                {view === 'customers' && (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                            <h3 className="text-xl font-bold text-gray-800">Registered Customers</h3>
                        </div>
                        {customers.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">No customers found.</div>
                        ) : (
                            <table className="min-w-full text-left">
                                <thead className="bg-gray-100 uppercase text-xs font-semibold text-gray-600">
                                    <tr>
                                        <th className="px-6 py-3">Name</th>
                                        <th className="px-6 py-3">Email</th>
                                        <th className="px-6 py-3">Phone</th>
                                        <th className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredCustomers.map((c) => (
                                        <tr key={c.email} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 font-bold text-indigo-900">{c.name}</td>
                                            <td className="px-6 py-4">{c.email}</td>
                                            <td className="px-6 py-4 text-gray-600">{c.phone}</td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => confirmDelete(c.email, 'CUSTOMER')}
                                                    className="text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg font-bold text-xs shadow-md transition"
                                                >
                                                    Delete User
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

            </div>
            {/* Toast Notification */}
            {toast.visible && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, visible: false })}
                />
            )}

            {/* Confirmation Modal */}
            <ConfirmationModal
                isOpen={deleteModal.open}
                title={deleteModal.type === 'GARAGE' ? "Delete Garage?" : "Delete Customer?"}
                message={deleteModal.type === 'GARAGE'
                    ? "Are you sure you want to delete this garage? This action is permanent."
                    : "Are you sure you want to delete this customer? All their bookings will be removed."}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteModal({ open: false, id: null, type: null })}
                confirmText={deleteModal.type === 'GARAGE' ? "Delete Garage" : "Delete Customer"}
            />
        </div>
    );
};

export default AdminDashboard;
