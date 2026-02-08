import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Toast from '../../components/Toast';

const CustomerDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [view, setView] = useState('garages'); // 'garages', 'vehicles', 'history', 'book'

    // Data
    const [vehicles, setVehicles] = useState([]);
    const [garages, setGarages] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [services, setServices] = useState([]);
    const [bookings, setBookings] = useState([]);

    // Booking Flow State
    const [selectedGarage, setSelectedGarage] = useState(null);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [selectedServices, setSelectedServices] = useState([]);

    // Toast State
    const [toast, setToast] = useState({ message: '', type: '', visible: false });
    const showToast = (message, type = 'success') => {
        setToast({ message, type, visible: true });
    };

    // Forms
    const [newVehicle, setNewVehicle] = useState({ brand: '', model: '', registrationNumber: '', vehicleType: 'CAR' });
    const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
    const [editingVehicleId, setEditingVehicleId] = useState(null); // Track which vehicle is being edited

    useEffect(() => {
        if (user?.email) {
            fetchVehicles();
            fetchGarages();
        }
    }, [user]);

    useEffect(() => {
        if (selectedGarage && selectedVehicle) {
            fetchServices(selectedGarage.garageId, selectedVehicle.vehicleType);
        }
    }, [selectedGarage, selectedVehicle]);

    const fetchVehicles = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/customer/vehicles/${user.email}`);
            setVehicles(res.data);
        } catch (error) { console.error("Error fetching vehicles", error); }
    };

    const fetchGarages = async () => {
        try {
            const res = await axios.get('http://localhost:8080/customer/garages');
            setGarages(res.data);
        } catch (error) { console.error("Error fetching garages", error); }
    };

    const filteredGarages = garages.filter(g =>
        g.garageName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const fetchServices = async (garageId, type) => {
        // Debugging Alert
        // alert(`Fetching Services for GarageID: ${garageId} and VehicleType: ${type}`);
        console.log(`Fetching Services: /customer/services/${garageId}/${type}`);
        try {
            const res = await axios.get(`http://localhost:8080/customer/services/${garageId}/${type}`);
            console.log("Services Response:", res.data);
            setServices(res.data);
            if (res.data.length === 0) {
                // alert(`No services found for Garage ${garageId} and Type ${type}`);
            }
        } catch (error) { console.error("Error fetching services", error); }
    };

    const fetchMyBookings = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/customer/bookings/${user.email}`);
            setBookings(res.data);
        } catch (error) { console.error("Error fetching bookings", error); }
    };

    const handleAddVehicle = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...newVehicle,
                ownerEmail: user.email
            };

            if (editingVehicleId) {
                // Update
                await axios.put(`http://localhost:8080/customer/vehicles/${editingVehicleId}`, payload);
                showToast("Vehicle Updated Successfully!", "success");
            } else {
                // Create
                await axios.post('http://localhost:8080/customer/vehicles', payload);
                showToast("Vehicle Added Successfully!", "success");
            }

            setNewVehicle({ brand: '', model: '', registrationNumber: '', vehicleType: 'CAR' });
            setEditingVehicleId(null);
            setShowAddVehicleModal(false);
            fetchVehicles();
        } catch (error) {
            console.error("Error saving vehicle", error);
            showToast("Failed to save vehicle. Try again.", "error");
        }
    };

    const handleDeleteVehicle = async (id) => {
        if (!window.confirm("Are you sure you want to delete this vehicle?")) return;
        try {
            await axios.delete(`http://localhost:8080/customer/vehicles/${id}`);
            showToast("Vehicle Deleted Successfully!", "success");
            fetchVehicles();
        } catch (error) {
            console.error("Error deleting vehicle", error);
            showToast("Failed to delete vehicle.", "error");
        }
    };

    const openEditModal = (vehicle) => {
        setNewVehicle({
            brand: vehicle.brand,
            model: vehicle.model,
            registrationNumber: vehicle.registrationNumber,
            vehicleType: vehicle.vehicleType
        });
        setEditingVehicleId(vehicle.vehicleId);
        setShowAddVehicleModal(true);
    };

    const resetAndOpenAddModal = () => {
        setNewVehicle({ brand: '', model: '', registrationNumber: '', vehicleType: 'CAR' });
        setEditingVehicleId(null);
        setShowAddVehicleModal(true);
    };

    const handleBooking = async () => {
        if (!selectedGarage || !selectedVehicle || selectedServices.length === 0) {
            showToast("Please select garage, vehicle and at least one service.", "error");
            return;
        }

        const payload = {
            customerEmail: user.email,
            garageId: selectedGarage.garageId,
            vehicleId: selectedVehicle.vehicleId,
            serviceIds: selectedServices
        };

        try {
            await axios.post('http://localhost:8080/customer/bookings', payload);
            showToast("Booking Requested Successfully!", "success");
            setSelectedServices([]);
            setSelectedGarage(null);
            setSelectedVehicle(null);
            // Optional: redirect to history (not impl yet)
        } catch (error) {
            console.error("Booking failed", error);
            showToast("Booking failed. Please try again.", "error");
        }
    };

    const toggleService = (id) => {
        if (selectedServices.includes(id)) {
            setSelectedServices(selectedServices.filter(s => s !== id));
        } else {
            setSelectedServices([...selectedServices, id]);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="Customer Dashboard" />

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Hero / Welcome Section */}
                <div className="bg-gradient-to-r from-indigo-700 to-purple-800 rounded-3xl p-8 mb-10 text-white shadow-xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
                    <div className="relative z-10">
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Welcome Back, {user?.name || 'Customer'}!</h1>
                        <p className="text-indigo-100 text-lg opacity-90">Ready to service your vehicle today?</p>
                    </div>
                    {/* Decorative Circles */}
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 bg-pink-500 opacity-20 rounded-full blur-3xl"></div>
                </div>

                {/* Premium Navigation Tabs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <button
                        onClick={() => setView('garages')}
                        className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${view === 'garages' || view === 'book'
                            ? 'border-indigo-600 bg-white ring-4 ring-indigo-50 shadow-xl'
                            : 'border-white bg-white hover:border-indigo-200 shadow-md text-gray-600'
                            }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${view === 'garages' || view === 'book' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-indigo-600 group-hover:bg-indigo-100'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${view === 'garages' || view === 'book' ? 'text-indigo-900' : 'text-gray-800'}`}>Find A Garage</h3>
                        <p className="text-sm text-gray-500">Book a new service appointment</p>
                    </button>

                    <button
                        onClick={() => setView('vehicles')}
                        className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${view === 'vehicles'
                            ? 'border-indigo-600 bg-white ring-4 ring-indigo-50 shadow-xl'
                            : 'border-white bg-white hover:border-indigo-200 shadow-md text-gray-600'
                            }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${view === 'vehicles' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-indigo-600 group-hover:bg-indigo-100'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m8-2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${view === 'vehicles' ? 'text-indigo-900' : 'text-gray-800'}`}>My Vehicles</h3>
                        <p className="text-sm text-gray-500">Manage your cars & bikes</p>
                    </button>

                    <button
                        onClick={() => { setView('history'); fetchMyBookings(); }}
                        className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${view === 'history'
                            ? 'border-indigo-600 bg-white ring-4 ring-indigo-50 shadow-xl'
                            : 'border-white bg-white hover:border-indigo-200 shadow-md text-gray-600'
                            }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${view === 'history' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-indigo-600 group-hover:bg-indigo-100'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${view === 'history' ? 'text-indigo-900' : 'text-gray-800'}`}>Booking History</h3>
                        <p className="text-sm text-gray-500">Track status & view bills</p>
                    </button>
                </div>

                {view === 'vehicles' && (
                    <div className="animate-fade-in-up">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-gray-800 border-l-4 border-indigo-600 pl-4">My Fleet</h3>
                            {/* Floating 'Add' button replaced with a clean header button */}
                            <button
                                onClick={resetAndOpenAddModal}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition flex items-center"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                Add Vehicle
                            </button>
                        </div>

                        {vehicles.length === 0 && (
                            <div className="text-center p-10 bg-white rounded-2xl shadow-sm border border-dashed border-gray-300">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                </div>
                                <p className="text-gray-500 italic text-lg">No vehicles added yet. Add your first ride!</p>
                            </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {vehicles
                                .sort((a, b) => b.vehicleId - a.vehicleId) // Sort by Newest
                                .map(v => (
                                    <div key={v.vehicleId} className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl transition-all transform hover:-translate-y-1 relative overflow-hidden group">
                                        <div className={`absolute top-0 left-0 w-2 h-full ${v.vehicleType === 'CAR' ? 'bg-indigo-500' : v.vehicleType === 'BIKE' ? 'bg-orange-500' : 'bg-green-500'}`}></div>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-extrabold text-xl text-gray-800">{v.brand} {v.model}</h4>
                                                <p className="text-gray-400 text-sm mt-1 uppercase tracking-wider font-semibold">{v.vehicleType}</p>
                                                <div className="bg-gray-100 text-gray-600 px-3 py-1 rounded-lg mt-3 inline-block font-mono text-sm border border-gray-200">
                                                    {v.registrationNumber}
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end space-y-2">
                                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg ${v.vehicleType === 'CAR' ? 'bg-indigo-500' : v.vehicleType === 'BIKE' ? 'bg-orange-500' : 'bg-green-500'}`}>
                                                    {v.vehicleType === 'CAR' && (
                                                        <svg className="w-7 h-7" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"></path></svg>
                                                    )}
                                                    {v.vehicleType === 'BIKE' && (
                                                        <svg className="w-7 h-7" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M5 13c0 1.66 1.34 3 3 3s3-1.34 3-3-1.34-3-3-3-3 1.34-3 3zm11 0c0 1.66 1.34 3 3 3s3-1.34 3-3-1.34-3-3-3-3 1.34-3 3zm1 5.5c-1.26 0-2.35-.64-3-1.63-.65.99-1.74 1.63-3 1.63s-2.35-.64-3-1.63c-.65.99-1.74 1.63-3 1.63-1.93 0-3.5-1.57-3.5-3.5S5.07 10 7 10h.5l-.65-3.58a2 2 0 0 1 1.97-2.42h6.36a2 2 0 0 1 1.97 2.42L16.5 10h.5c1.93 0 3.5 1.57 3.5 3.5S18.93 18.5 17 18.5z"></path></svg>
                                                    )}
                                                    {v.vehicleType === 'HEAVY_VEHICLE' && (
                                                        <svg className="w-7 h-7" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"></path></svg>
                                                    )}
                                                </div>
                                                <div className="flex space-x-1 mt-2">
                                                    <button onClick={() => openEditModal(v)} className="bg-gray-100 hover:bg-blue-100 text-blue-600 p-2 rounded-lg transition" title="Edit">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                                    </button>
                                                    <button onClick={() => handleDeleteVehicle(v.vehicleId)} className="bg-gray-100 hover:bg-red-100 text-red-600 p-2 rounded-lg transition" title="Delete">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                        </div>

                        {/* Add Vehicle Modal */}
                        {showAddVehicleModal && (
                            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                                <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-fade-in-up relative">
                                    <button
                                        onClick={() => setShowAddVehicleModal(false)}
                                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                    <h3 className="text-2xl font-bold mb-6 text-gray-800">{editingVehicleId ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
                                    <form onSubmit={handleAddVehicle} className="space-y-5">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Brand</label>
                                            <input type="text" placeholder="e.g. Toyota" className="w-full border-gray-200 bg-gray-50 border p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition outline-none" value={newVehicle.brand} onChange={e => setNewVehicle({ ...newVehicle, brand: e.target.value })} required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Model</label>
                                            <input type="text" placeholder="e.g. Camry" className="w-full border-gray-200 bg-gray-50 border p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition outline-none" value={newVehicle.model} onChange={e => setNewVehicle({ ...newVehicle, model: e.target.value })} required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Registration No.</label>
                                            <input type="text" placeholder="MH-12-AB-1234" className="w-full border-gray-200 bg-gray-50 border p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition outline-none" value={newVehicle.registrationNumber} onChange={e => setNewVehicle({ ...newVehicle, registrationNumber: e.target.value })} required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Type</label>
                                            <div className="relative">
                                                <select className="w-full border-gray-200 bg-gray-50 border p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition outline-none appearance-none" value={newVehicle.vehicleType} onChange={e => setNewVehicle({ ...newVehicle, vehicleType: e.target.value })}>
                                                    <option value="CAR">Car</option>
                                                    <option value="BIKE">Bike</option>
                                                    <option value="HEAVY_VEHICLE">Heavy Vehicle</option>
                                                </select>
                                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                                </div>
                                            </div>
                                        </div>
                                        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition shadow-lg hover:shadow-indigo-500/30 transform active:scale-95 text-lg block mt-4">
                                            {editingVehicleId ? 'Update Vehicle' : 'Save Vehicle'}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {(view === 'garages' || view === 'book') && (
                    <div className="space-y-6">
                        {/* Step 1: Browse Garages (Only show if not yet selected) */}
                        {!selectedGarage && (
                            <div className="bg-white rounded-xl shadow p-8">
                                <h2 className="text-2xl font-bold text-indigo-900 border-b pb-4 mb-6">Find a Garage Service</h2>
                                {/* Search Bar */}
                                <div className="mb-6">
                                    <input
                                        type="text"
                                        placeholder="Search by Garage Name or Location..."
                                        className="w-full border p-4 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 text-lg outline-none"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredGarages.map(g => (
                                        <div
                                            key={g.garageId}
                                            className="border p-6 rounded-xl hover:shadow-xl transition cursor-pointer bg-white group hover:border-indigo-300 transform hover:-translate-y-1"
                                            onClick={() => { setSelectedGarage(g); setView('book'); }}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-800 group-hover:text-indigo-600 transition">{g.garageName}</h3>
                                                    <p className="text-gray-500 mt-2 flex items-start">
                                                        <svg className="w-5 h-5 mr-1 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                        <span className="text-sm">{g.address}</span>
                                                    </p>
                                                    <p className="text-gray-500 text-sm mt-1 ml-6">{g.phone}</p>
                                                </div>
                                            </div>
                                            <div className="mt-4 pt-4 border-t flex justify-end">
                                                <button className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg text-sm font-bold group-hover:bg-indigo-600 group-hover:text-white transition">Select Garage &rarr;</button>
                                            </div>
                                        </div>
                                    ))}
                                    {filteredGarages.length === 0 && (
                                        <div className="col-span-3 text-center py-10 text-gray-500 italic">No garages found matching '{searchTerm}'.</div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Booking Flow */}
                        {selectedGarage && (
                            <div className="bg-white rounded-xl shadow p-8 animate-fade-in-up">
                                <button onClick={() => { setSelectedGarage(null); setView('garages'); setSelectedServices([]); setSelectedVehicle(null); }} className="text-indigo-600 hover:text-indigo-800 hover:underline mb-6 flex items-center font-medium">
                                    &larr; Back to Garage List
                                </button>
                                <div className="border-b pb-6 mb-8">
                                    <h2 className="text-3xl font-bold text-gray-900">Booking Service at <span className="text-indigo-600">{selectedGarage.garageName}</span></h2>
                                    <p className="text-gray-500 mt-2 flex items-center"><svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>{selectedGarage.address}</p>
                                </div>

                                {/* Step 1: Select Vehicle */}
                                <div className="mb-10">
                                    <h3 className="text-xl font-bold mb-6 flex items-center text-gray-800"><span className="bg-indigo-100 text-indigo-800 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm border border-indigo-200">1</span> Select Your Vehicle</h3>
                                    {vehicles.length === 0 ? (
                                        <div className="text-yellow-700 bg-yellow-50 p-6 rounded-xl border border-yellow-200">
                                            You haven't added any vehicles yet. Please go to <button onClick={() => setView('vehicles')} className="underline font-bold hover:text-yellow-900">My Vehicles</button> to add one first.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {vehicles.map(v => (
                                                <div
                                                    key={v.vehicleId}
                                                    onClick={() => {
                                                        if (selectedVehicle?.vehicleId !== v.vehicleId) {
                                                            setSelectedVehicle(v);
                                                            setSelectedServices([]);
                                                        }
                                                    }}
                                                    className={`border-2 p-5 rounded-xl cursor-pointer transition relative overflow-hidden group ${selectedVehicle?.vehicleId === v.vehicleId ? 'border-indigo-600 bg-indigo-50 shadow-md' : 'border-gray-100 hover:border-indigo-300 hover:bg-gray-50'}`}
                                                >
                                                    <div className="font-bold text-gray-800 text-lg">{v.brand} {v.model}</div>
                                                    <div className="text-xs font-bold uppercase mt-2 inline-block px-2 py-1 bg-white rounded border border-gray-200 text-gray-600 group-hover:border-indigo-200 group-hover:text-indigo-600">{v.vehicleType}</div>
                                                    <div className="text-sm text-gray-500 mt-2 font-mono">{v.registrationNumber}</div>
                                                    {selectedVehicle?.vehicleId === v.vehicleId && (
                                                        <div className="absolute top-0 right-0 p-1.5 bg-indigo-600 text-white rounded-bl-xl shadow-sm">
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Step 2: Select Services */}
                                {selectedVehicle && (
                                    <div className="animate-fade-in-up">
                                        <h3 className="text-xl font-bold mb-6 flex items-center text-gray-800"><span className="bg-indigo-100 text-indigo-800 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm border border-indigo-200">2</span> Select Services</h3>

                                        {services.length === 0 ? (
                                            <p className="text-gray-500 italic p-6 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                                No services found for <span className="font-bold">{selectedVehicle.vehicleType}</span> at this garage.
                                            </p>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                                                {services.map(s => (
                                                    <div
                                                        key={s.serviceId}
                                                        onClick={() => toggleService(s.serviceId)}
                                                        className={`border-2 p-5 rounded-xl cursor-pointer flex justify-between items-center transition select-none ${selectedServices.includes(s.serviceId) ? 'border-indigo-600 bg-indigo-600 text-white shadow-lg transform scale-[1.01]' : 'border-gray-100 hover:border-indigo-300 hover:bg-white bg-gray-50'}`}
                                                    >
                                                        <span className="font-bold text-lg">{s.serviceName}</span>
                                                        <div className="flex items-center">
                                                            <span className={`font-bold mr-3 text-lg ${selectedServices.includes(s.serviceId) ? 'text-indigo-100' : 'text-green-600'}`}>₹{s.price}</span>
                                                            {selectedServices.includes(s.serviceId) ? (
                                                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                                            ) : (
                                                                <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Step 3: Confirm Booking */}
                                        {selectedServices.length > 0 && (
                                            <div className="mt-10 p-8 bg-gray-900 text-white rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-center animate-fade-in-up">
                                                <div className="mb-4 md:mb-0">
                                                    <p className="text-gray-400 text-sm uppercase tracking-wider font-bold">Estimated Total</p>
                                                    <p className="text-4xl font-extrabold mt-1 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
                                                        ₹{services.filter(s => selectedServices.includes(s.serviceId)).reduce((sum, s) => sum + s.price, 0)}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1">{selectedServices.length} services selected</p>
                                                </div>
                                                <button
                                                    onClick={handleBooking}
                                                    className="w-full md:w-auto bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-green-500/50 transition transform hover:-translate-y-1 active:scale-95"
                                                >
                                                    Confirm Booking Request
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {view === 'history' && (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden animate-fade-in-up">
                        <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-800">My Booking History</h3>
                            <button onClick={fetchMyBookings} className="text-indigo-600 hover:text-indigo-800 text-sm font-bold">Refresh List</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left">
                                <thead className="bg-gray-100 uppercase text-xs font-semibold text-gray-600">
                                    <tr>
                                        <th className="px-6 py-4">Booking ID</th>
                                        <th className="px-6 py-4">Vehicle</th>
                                        <th className="px-6 py-4">Services</th>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {bookings.length === 0 ? (
                                        <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500 italic">No bookings found. Book a service first!</td></tr>
                                    ) : bookings
                                        .sort((a, b) => b.bookingId - a.bookingId)
                                        .map(b => (
                                            <tr key={b.bookingId} className="hover:bg-gray-50 transition">
                                                <td className="px-6 py-4 font-bold text-gray-700">#{b.bookingId}</td>
                                                <td className="px-6 py-4 font-medium">{b.vehicleModel} <span className="text-xs text-gray-400 block">{b.vehicleNumber}</span></td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {b.serviceNames?.map((sn, i) => (
                                                            <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded border border-gray-200">{sn}</span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{new Date(b.date).toLocaleDateString()}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${b.status === 'COMPLETED' || b.status === 'PAID' ? 'bg-green-100 text-green-800' :
                                                        b.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
                                                            b.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-800' :
                                                                b.status === 'REJECTED' || b.status === 'glitch' ? 'bg-red-100 text-red-800' :
                                                                    'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {b.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {b.status !== 'REJECTED' && b.status !== 'glitch' && (
                                                        <button onClick={() => navigate(`/bill/${b.bookingId}`)} className="text-indigo-600 hover:text-indigo-900 font-bold text-sm hover:underline">
                                                            View Details
                                                        </button>
                                                    )}
                                                    {(b.status === 'REJECTED' || b.status === 'glitch') && (
                                                        <span className="text-gray-400 text-sm italic">No Action</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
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

export default CustomerDashboard;
