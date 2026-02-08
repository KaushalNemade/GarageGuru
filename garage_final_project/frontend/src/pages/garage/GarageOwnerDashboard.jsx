import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import { AuthContext } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import ConfirmationModal from '../../components/ConfirmationModal';

const GarageOwnerDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [garage, setGarage] = useState(null);
    const [loading, setLoading] = useState(true); // Add loading state
    const [services, setServices] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [view, setView] = useState('bookings'); // 'bookings' or 'services'
    const [searchTerm, setSearchTerm] = useState('');
    const [newGarage, setNewGarage] = useState({
        garageName: '', address: '', phone: ''
    });

    // New Service Form
    const [newService, setNewService] = useState({
        serviceName: '',
        vehicleType: 'CAR',
        price: '',
        garageId: ''
    });

    // Toast & Modal State
    const [toast, setToast] = useState({ message: '', type: '', visible: false });
    const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

    const showToast = (message, type = 'success') => {
        setToast({ message, type, visible: true });
    };

    useEffect(() => {
        if (user?.email) {
            fetchMyGarage();
        }
    }, [user]);

    useEffect(() => {
        if (garage) {
            fetchServices();
            fetchBookings();
            setNewService(prev => ({ ...prev, garageId: garage.garageId }));
        }
    }, [garage]);

    const fetchMyGarage = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/garage/my-garage/${user.email}`);
            if (res.data) {
                setGarage(res.data);
            }
        } catch (error) {
            console.error("No garage found", error);
            if (error.response && (error.response.status === 403 || error.response.status === 401)) {
                alert("Session expired. Please login again.");
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchBookings = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/garage/bookings/${garage.garageId}`);
            setBookings(res.data);
        } catch (error) {
            console.error("Error fetching bookings", error);
        }
    };

    const filteredBookings = bookings.filter(b =>
        b.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.vehicleName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const fetchServices = async () => {
        try {
            // We need a backend endpoint to get services by garageId (regardless of type)
            // Using type 'CAR' as a fallback for now or we build getAllByGarage endpoint.
            // Or better, filter on frontend if needed or add new backend endpoint.
            // For now, let's use the new 'services' variable state more broadly?
            // Actually, the previous code was empty.
            // Let's implement getting ALL services for this garage. 
            // We might need to add getServicesByGarage(id) to backend. 
            // For now I will assume we can iterate types or just add an endpoint.
            // Let's add that endpoint quickly to backend ServiceService?
            // No, let's use the one we have? 
            // Wait, I didn't add getAllServicesByGarage endpoint.
            // I will use `http://localhost:8080/garage/services/CAR` etc? No that's generic.
            // Let's rely on standard practice: Use the garageId.
            // I'll add a quick endpoint in backend or just loop types here.
            // Looping types for now.
            const types = ['CAR', 'BIKE', 'HEAVY_VEHICLE'];
            let allServices = [];
            for (const t of types) {
                const res = await axios.get(`http://localhost:8080/customer/services/${garage.garageId}/${t}`);
                allServices = [...allServices, ...res.data];
            }
            setServices(allServices);
        } catch (e) { console.error(e); }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await axios.put(`http://localhost:8080/garage/bookings/${id}/status/${status}`);
            fetchBookings();
        } catch (error) {
            console.error("Error updating status", error);
        }
    };

    // Helper to clean backend error messages
    const cleanErrorMessage = (error) => {
        const msg = error.response?.data?.message || "An error occurred";
        // Remove "409 CONFLICT" or similar prefixes if present
        return msg.replace(/^\d{3}\s+[A-Z_]+\s+"(.*)"$/, '$1').replace(/^\d{3}\s+[A-Z_]+\s+/, '');
    };

    const handlePaymentUpdate = async (id, status) => {
        try {
            await axios.put(`http://localhost:8080/garage/bookings/${id}/payment-status/${status}`);
            fetchBookings();
            showToast("Payment Status Updated", "success");
        } catch (error) {
            console.error("Error updating payment status", error);
            showToast(cleanErrorMessage(error), "error");
        }
    };

    const handleCreateGarage = async (e) => {
        e.preventDefault();
        try {
            // Owner email is from logged in user
            const payload = { ...newGarage, ownerEmail: user.email };
            await axios.post('http://localhost:8080/garage/create', payload);
            fetchMyGarage();
            showToast("Garage Created Successfully!", "success");
        } catch (error) {
            console.error("Error creating garage", error);
            showToast(cleanErrorMessage(error), "error");
        }
    };

    const [editingServiceId, setEditingServiceId] = useState(null);

    const handleEditClick = (service) => {
        setNewService({
            serviceName: service.serviceName,
            vehicleType: service.vehicleType,
            price: service.price,
            garageId: garage.garageId
        });
        setEditingServiceId(service.serviceId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingServiceId(null);
        setNewService({ serviceName: '', vehicleType: 'CAR', price: '', garageId: garage.garageId });
    };

    const handleUpdateService = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:8080/garage/services/${editingServiceId}`, newService);
            showToast("Service Updated Successfully!", "success");
            handleCancelEdit();
            fetchServices();
        } catch (error) {
            console.error("Error updating service", error);
            showToast(cleanErrorMessage(error), "error");
        }
    };

    const handleAddService = async (e) => {
        e.preventDefault();
        if (editingServiceId) {
            handleUpdateService(e);
            return;
        }
        try {
            await axios.post('http://localhost:8080/garage/services', newService);
            showToast("Service Added Successfully!", "success");
            setNewService({ ...newService, serviceName: '', price: '' });
            fetchServices();
        } catch (error) {
            console.error("Error adding service", error);
            showToast(cleanErrorMessage(error), "error");
        }
    };

    const confirmDeleteService = (id) => {
        setDeleteModal({ open: true, id });
    };

    const handleDeleteService = async () => {
        const id = deleteModal.id;
        if (!id) return;

        try {
            await axios.delete(`http://localhost:8080/garage/services/${id}`);
            showToast("Service Deleted Successfully!", "success");
            fetchServices();
        } catch (error) {
            console.error("Delete failed", error);
            showToast(cleanErrorMessage(error), "error");
        } finally {
            setDeleteModal({ open: false, id: null });
        }
    };

    if (loading) return <div className="p-10 text-xl font-bold text-gray-600">Loading Garage Data...</div>;

    if (!garage) return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="Garage Dashboard" />
            <div className="p-10 max-w-2xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg p-8">
                    <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Setup Your Garage</h2>
                    <p className="text-gray-600 mb-8 text-center">
                        Register your garage to start accepting bookings.
                    </p>
                    <form onSubmit={handleCreateGarage} className="space-y-4">
                        <input type="text" placeholder="Garage Name" className="w-full border p-3 rounded" value={newGarage.garageName} onChange={e => setNewGarage({ ...newGarage, garageName: e.target.value })} required />
                        <input type="text" placeholder="Address" className="w-full border p-3 rounded" value={newGarage.address} onChange={e => setNewGarage({ ...newGarage, address: e.target.value })} required />
                        <input type="text" placeholder="Phone" className="w-full border p-3 rounded" value={newGarage.phone} onChange={e => setNewGarage({ ...newGarage, phone: e.target.value })} required />
                        <button className="w-full bg-indigo-600 text-white font-bold py-3 rounded hover:bg-indigo-700">Create Garage</button>
                    </form>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title={`Garage Dashboard: ${garage.garageName}`} />

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Hero / Welcome Section */}
                <div className="bg-gradient-to-r from-blue-700 to-cyan-700 rounded-3xl p-8 mb-10 text-white shadow-xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
                    <div className="relative z-10">
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2">{garage.garageName}</h1>
                        <p className="text-blue-100 text-lg opacity-90">Manage your bookings and services efficiently.</p>
                    </div>
                    {/* Decorative Elements */}
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl"></div>
                </div>

                {/* Dashboard Tabs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <button
                        onClick={() => setView('bookings')}
                        className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${view === 'bookings'
                            ? 'border-blue-600 bg-white ring-4 ring-blue-50 shadow-xl'
                            : 'border-white bg-white hover:border-blue-200 shadow-md text-gray-600'
                            }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${view === 'bookings' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-blue-600 group-hover:bg-blue-100'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${view === 'bookings' ? 'text-blue-900' : 'text-gray-800'}`}>Active Bookings</h3>
                        <p className="text-sm text-gray-500">Manage incoming requests & current work</p>
                    </button>

                    <button
                        onClick={() => setView('history')}
                        className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${view === 'history'
                            ? 'border-blue-600 bg-white ring-4 ring-blue-50 shadow-xl'
                            : 'border-white bg-white hover:border-blue-200 shadow-md text-gray-600'
                            }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${view === 'history' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-blue-600 group-hover:bg-blue-100'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${view === 'history' ? 'text-blue-900' : 'text-gray-800'}`}>Order History</h3>
                        <p className="text-sm text-gray-500">View past services & rejected requests</p>
                    </button>

                    <button
                        onClick={() => setView('services')}
                        className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${view === 'services'
                            ? 'border-blue-600 bg-white ring-4 ring-blue-50 shadow-xl'
                            : 'border-white bg-white hover:border-blue-200 shadow-md text-gray-600'
                            }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${view === 'services' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-blue-600 group-hover:bg-blue-100'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${view === 'services' ? 'text-blue-900' : 'text-gray-800'}`}>Manage Services</h3>
                        <p className="text-sm text-gray-500">Update pricings & add new services</p>
                    </button>
                </div>

                {(view === 'bookings' || view === 'history') && (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden">
                        {/* Search Bar */}
                        <div className="p-4 border-b flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-700">{view === 'bookings' ? 'Active Requests & Work' : 'Past Bookings & History'}</h3>
                            <input
                                type="text"
                                placeholder="Search..."
                                className="w-full md:w-1/3 border p-2 rounded shadow-sm focus:ring-2 focus:ring-indigo-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <table className="min-w-full text-left">
                            <thead className="bg-gray-100 uppercase text-xs font-semibold text-gray-600">
                                <tr>
                                    <th className="px-6 py-3">Details</th>
                                    <th className="px-6 py-3">Customer</th>
                                    <th className="px-6 py-3">Vehicle</th>
                                    <th className="px-6 py-3">Status</th>
                                    {view === 'bookings' && <th className="px-6 py-3 text-center">Action</th>}
                                    <th className="px-6 py-3 text-center">Bill</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredBookings
                                    .filter(b => {
                                        const activeStatuses = ['REQUESTED', 'ACCEPTED', 'IN_PROGRESS'];
                                        const historyStatuses = ['COMPLETED', 'REJECTED', 'PAID']; // Assuming PAID is a status or part of COMPLETED logic
                                        if (view === 'bookings') return activeStatuses.includes(b.status);
                                        return !activeStatuses.includes(b.status);
                                    })
                                    .length === 0 ? (
                                    <tr><td colSpan={view === 'bookings' ? "6" : "5"} className="px-6 py-4 text-center text-gray-500">No bookings match your search.</td></tr>
                                ) : filteredBookings
                                    .filter(b => {
                                        const activeStatuses = ['REQUESTED', 'ACCEPTED', 'IN_PROGRESS'];
                                        // A booking is "Active/Actionable" if it's in an active status OR if it has a PENDING payment
                                        const isActionable = activeStatuses.includes(b.status) || b.paymentStatus === 'PENDING';

                                        if (view === 'bookings') return isActionable;
                                        return !isActionable;
                                    })
                                    .sort((a, b) => b.bookingId - a.bookingId)
                                    .map(b => (
                                        <tr key={b.bookingId} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold">ID: #{b.bookingId}</div>
                                                <div className="text-xs text-gray-500">{new Date(b.date).toLocaleDateString()}</div>
                                                <div className="text-xs text-indigo-600">{b.serviceNames?.join(', ')}</div>
                                            </td>
                                            <td className="px-6 py-4">{b.customerName}</td>
                                            <td className="px-6 py-4">{b.vehicleName}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col space-y-1">
                                                    {/* Booking Status Badge */}
                                                    <span className={`px-2 py-1 rounded text-xs font-bold text-center w-fit ${b.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                        b.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
                                                            b.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-800' :
                                                                b.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                                                                    'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {b.status}
                                                    </span>

                                                    {/* Payment Status Badge - Show only if relevant */}
                                                    {b.paymentStatus && b.paymentStatus !== null && (
                                                        <span className={`px-2 py-1 rounded text-xs font-bold text-center w-fit ${b.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' :
                                                            b.paymentStatus === 'PENDING' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-600'
                                                            }`}>
                                                            {b.paymentStatus === 'PENDING' ? 'PAYMENT PENDING' : b.paymentStatus}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            {view === 'bookings' && (
                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                                        {b.status === 'REQUESTED' && (
                                                            <>
                                                                <button onClick={() => handleStatusUpdate(b.bookingId, 'ACCEPTED')} className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg shadow-sm text-sm font-bold transition-all hover:-translate-y-0.5 w-24">
                                                                    Accept
                                                                </button>
                                                                <button onClick={() => handleStatusUpdate(b.bookingId, 'REJECTED')} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg shadow-sm text-sm font-bold transition-all hover:-translate-y-0.5 w-24">
                                                                    Reject
                                                                </button>
                                                            </>
                                                        )}
                                                        {b.status === 'ACCEPTED' && (
                                                            <button onClick={() => handleStatusUpdate(b.bookingId, 'IN_PROGRESS')} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg shadow-sm text-sm font-bold transition-all hover:-translate-y-0.5 w-32 py-2">
                                                                Start Work
                                                            </button>
                                                        )}
                                                        {b.status === 'IN_PROGRESS' && (
                                                            <button onClick={() => handleStatusUpdate(b.bookingId, 'COMPLETED')} className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg shadow-sm text-sm font-bold transition-all hover:-translate-y-0.5 w-36 py-2">
                                                                Complete Work
                                                            </button>
                                                        )}
                                                        {/* Payment Approval - Check Payment Status independently (Only for CASH) */}
                                                        {b.paymentStatus === 'PENDING' && b.paymentMethod === 'CASH' && (
                                                            <button onClick={() => handlePaymentUpdate(b.bookingId, 'PAID')} className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg shadow-sm text-sm font-bold transition-all hover:-translate-y-0.5 animate-pulse w-36 py-2">
                                                                Approve Payment
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                            <td className="px-6 py-4 text-center">
                                                {/* View Bill only if NOT Rejected */}
                                                {b.status !== 'REJECTED' && (
                                                    <button onClick={() => navigate(`/bill/${b.bookingId}`)} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg font-bold text-sm transition border border-gray-300 w-24">
                                                        View Bill
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {view === 'services' && (
                    <div className="space-y-8">
                        {/* Add/Edit Service Form */}
                        <div className={`bg-white rounded-xl shadow-md p-6 max-w-lg mx-auto border ${editingServiceId ? 'border-yellow-400 ring-2 ring-yellow-100' : 'border-indigo-100'}`}>
                            <h3 className={`text-xl font-bold mb-4 ${editingServiceId ? 'text-yellow-700' : 'text-indigo-700'}`}>
                                {editingServiceId ? 'Edit Service' : 'Add New Service'}
                            </h3>
                            <form onSubmit={handleAddService} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold mb-1">Service Name</label>
                                    <input
                                        type="text"
                                        className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        value={newService.serviceName}
                                        onChange={e => setNewService({ ...newService, serviceName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold mb-1">Vehicle Type</label>
                                        <select
                                            className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500"
                                            value={newService.vehicleType}
                                            onChange={e => setNewService({ ...newService, vehicleType: e.target.value })}
                                            disabled={!!editingServiceId}
                                        >
                                            <option value="CAR">Car</option>
                                            <option value="BIKE">Bike</option>
                                            <option value="HEAVY_VEHICLE">Heavy Vehicle</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold mb-1">Price</label>
                                        <input
                                            type="number"
                                            className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500"
                                            value={newService.price}
                                            onChange={e => setNewService({ ...newService, price: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="flex space-x-2">
                                    <button className={`w-full font-bold py-2 rounded transition-colors text-white ${editingServiceId ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                                        {editingServiceId ? 'Update Service' : 'Add Service'}
                                    </button>
                                    {editingServiceId && (
                                        <button type="button" onClick={handleCancelEdit} className="px-4 py-2 bg-gray-200 text-gray-700 font-bold rounded hover:bg-gray-300">
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>

                        {/* List Existing Services */}
                        <div className="bg-white rounded-xl shadow-md overflow-hidden">
                            <h3 className="text-xl font-bold p-6 border-b bg-gray-50">Your Services</h3>
                            <table className="min-w-full text-left">
                                <thead className="bg-gray-100 uppercase text-xs font-semibold text-gray-600">
                                    <tr>
                                        <th className="px-6 py-3">Service Name</th>
                                        <th className="px-6 py-3">Type</th>
                                        <th className="px-6 py-3">Price</th>
                                        <th className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {services
                                        .sort((a, b) => b.serviceId - a.serviceId) // Sort by Newest
                                        .map(s => (
                                            <tr key={s.serviceId} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 font-medium text-gray-900">{s.serviceName}</td>
                                                <td className="px-6 py-4">
                                                    <span className="px-2 py-1 bg-gray-100 rounded text-xs font-bold text-gray-600">{s.vehicleType}</span>
                                                </td>
                                                <td className="px-6 py-4 font-bold text-green-600">₹{s.price}</td>
                                                <td className="px-6 py-4 flex space-x-2">
                                                    <button onClick={() => handleEditClick(s)} className="text-blue-600 hover:text-blue-800 text-sm font-bold bg-blue-50 px-3 py-1 rounded">Edit</button>
                                                    <button onClick={() => confirmDeleteService(s.serviceId)} className="text-red-500 hover:text-red-700 text-sm font-bold bg-red-50 px-3 py-1 rounded">Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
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
                title="Delete Service?"
                message="Are you sure you want to remove this service? This action cannot be undone."
                onConfirm={handleDeleteService}
                onCancel={() => setDeleteModal({ open: false, id: null })}
                confirmText="Delete Service"
            />
        </div>
    );
};

export default GarageOwnerDashboard;
