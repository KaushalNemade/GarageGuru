import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';

const BillPage = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    // Toast State
    const [toast, setToast] = useState({ message: '', type: '', visible: false });
    const showToast = (message, type = 'success') => {
        setToast({ message, type, visible: true });
    };

    useEffect(() => {
        const fetchBill = async () => {
            try {
                const res = await axios.get(`http://localhost:8080/garage/bookings/${bookingId}/bill`);
                setBill(res.data);
            } catch (error) {
                console.error("Error fetching bill", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBill();
    }, [bookingId]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <div>Loading Bill...</div>;
    if (!bill) return <div className="p-10 text-center">Bill not found or not generated yet.</div>;



    // Helper to load Razorpay SDK
    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async (method) => {
        setLoading(true);

        // 1. Handle Cash Payment (Existing Logic)
        if (method === 'CASH') {
            try {
                const newPaymentStatus = 'PENDING';
                await axios.put(`http://localhost:8080/customer/bookings/${bookingId}/payment-status/${newPaymentStatus}?method=CASH`);

                // Refresh
                const res = await axios.get(`http://localhost:8080/garage/bookings/${bookingId}/bill`);
                setBill(res.data);
                setShowPaymentModal(false);
                showToast("Payment Recorded! Waiting for Garage Approval.", "info");
            } catch (error) {
                console.error("Cash Payment failed", error);
                showToast("Failed to record payment.", "error");
            } finally {
                setLoading(false);
            }
            return;
        }

        // 2. Handle Online Payment (Razorpay)
        if (method === 'CARD') {
            try {
                const isLoaded = await loadRazorpay();
                if (!isLoaded) {
                    showToast("Razorpay SDK failed to load. Check business connection.", "error");
                    setLoading(false);
                    return;
                }

                // A. Initiate Payment (Get Order ID)
                const initRes = await axios.post(`http://localhost:8080/customer/${bookingId}/pay/initiate`);
                const { orderId, keyId, amount, currency } = initRes.data;

                // B. Open Razorpay Checkout
                const options = {
                    key: keyId,
                    amount: amount.toString(),
                    currency: currency,
                    name: "GarageGuru",
                    description: `Bill Payment #${bill.billId}`,
                    order_id: orderId,
                    handler: async function (response) {
                        // C. Verify Payment on Success
                        try {
                            setLoading(true);
                            const verifyPayload = {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature
                            };

                            await axios.post(`http://localhost:8080/customer/${bookingId}/pay/verify`, verifyPayload);

                            // Refresh and Close
                            const res = await axios.get(`http://localhost:8080/garage/bookings/${bookingId}/bill`);
                            setBill(res.data);
                            setShowPaymentModal(false);
                            showToast("Payment Successful! Verified by Razorpay.", "success");

                        } catch (err) {
                            console.error("Verification Error", err);
                            showToast("Payment verification failed. Contact support.", "error");
                        } finally {
                            setLoading(false);
                        }
                    },
                    prefill: {
                        name: bill.customerName,
                        contact: "", // Add phone if avail
                        email: "" // Add email if avail
                    },
                    theme: {
                        color: "#4f46e5"
                    }
                };

                const rzp = new window.Razorpay(options);
                rzp.open();

            } catch (error) {
                console.error("Online Payment Init Failed", error);
                showToast("Could not initiate payment. Try again.", "error");
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 relative">
            <Navbar title="Service Bill" />
            <div className="max-w-3xl mx-auto p-8 my-10 bg-white shadow-xl rounded-xl border border-gray-200" id="bill-content">

                {/* Header */}
                <div className="flex justify-between items-start border-b pb-6 mb-6">
                    <div className="flex flex-col">
                        <div className="text-4xl font-extrabold tracking-wider drop-shadow-sm">
                            <span className="text-blue-900">Garage</span><span className="text-blue-500">Guru</span>
                        </div>
                        <span className="text-xs text-fuchsia-400 mt-1 uppercase tracking-widest font-semibold">Automotive Management System</span>
                    </div>
                    <div className="text-right">
                        <h1 className="text-2xl font-bold text-gray-800">{bill.garageName}</h1>
                        <p className="text-gray-500">Service Invoice</p>
                    </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                        <h3 className="font-bold text-gray-700">Bill To:</h3>
                        <p className="text-lg">{bill.customerName}</p>
                        <p className="text-gray-500">Vehicle: {bill.vehicleModel}</p>
                    </div>
                    <div className="text-right">
                        <h3 className="font-bold text-gray-700">Invoice Details:</h3>
                        <p><strong>Bill ID:</strong> #{bill.billId}</p>
                        <p><strong>Date:</strong> {new Date(bill.billDate).toLocaleDateString()}</p>
                    </div>
                </div>

                {/* Services Table */}
                <table className="w-full mb-8">
                    <thead className="bg-gray-100 border-b">
                        <tr>
                            <th className="text-left py-3 px-4">Service Description</th>
                            <th className="text-right py-3 px-4">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bill.services.map((s, index) => (
                            <tr key={index} className="border-b">
                                <td className="py-3 px-4">{s.serviceName}</td>
                                <td className="text-right py-3 px-4 font-mono">₹{s.price.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Total */}
                <div className="flex justify-end mb-8">
                    <div className="w-1/2 border-t pt-4">
                        <div className="flex justify-between items-center text-xl font-bold">
                            <span>Total Amount:</span>
                            <span className="text-indigo-700">₹{bill.totalAmount.toFixed(2)}</span>
                        </div>
                        {/* Payment Status Badge */}
                        <div className="flex justify-between items-center mt-2">
                            <span className="font-bold text-gray-600">Payment Status:</span>
                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${bill.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' :
                                bill.paymentStatus === 'FAILED' ? 'bg-red-100 text-red-800' :
                                    'bg-yellow-100 text-yellow-800'
                                }`}>
                                {bill.paymentStatus}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons (Hidden when printing) */}
                <div className="flex justify-between pt-8 border-t print:hidden">
                    <button
                        onClick={() => navigate(-1)}
                        className="px-6 py-2 bg-gray-200 rounded-lg font-bold text-gray-700 hover:bg-gray-300"
                    >
                        Back
                    </button>
                    <div className="space-x-4">
                        {user?.role === 'CUSTOMER' && bill.paymentStatus !== 'PAID' && ['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(bill.bookingStatus) && (
                            <button
                                onClick={() => setShowPaymentModal(true)}
                                className="px-6 py-2 bg-green-600 rounded-lg font-bold text-white hover:bg-green-700 shadow-lg animate-pulse"
                            >
                                Pay Now
                            </button>
                        )}

                        {/* Status Warnings */}
                        {user?.role === 'CUSTOMER' && bill.bookingStatus === 'REQUESTED' && (
                            <span className="text-sm text-gray-500 italic mr-4">Waiting for Garage Approval</span>
                        )}
                        {bill.bookingStatus !== 'REQUESTED' && (
                            <button
                                onClick={handlePrint}
                                className="px-6 py-2 bg-indigo-600 rounded-lg font-bold text-white hover:bg-indigo-700 shadow-lg"
                            >
                                Print Invoice
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-fade-in-up">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h3 className="text-2xl font-bold text-gray-800">Choose Payment Method</h3>
                            <button onClick={() => setShowPaymentModal(false)} className="text-gray-400 hover:text-gray-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <p className="text-gray-600 mb-4">Total Payable: <span className="font-bold text-xl text-indigo-700">₹{bill.totalAmount.toFixed(2)}</span></p>

                            <button
                                onClick={() => handlePayment('CARD')}
                                className="w-full flex items-center justify-between p-4 border rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition group"
                            >
                                <div className="flex items-center">
                                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mr-4 group-hover:bg-indigo-600 group-hover:text-white transition">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                                    </div>
                                    <span className="font-bold text-gray-700 group-hover:text-indigo-900">Credit / Debit Card</span>
                                </div>
                                <span className="text-xs text-gray-400">VISA/MasterCard</span>
                            </button>

                            <button
                                onClick={() => handlePayment('CASH')}
                                className="w-full flex items-center justify-between p-4 border rounded-xl hover:border-green-500 hover:bg-green-50 transition group"
                            >
                                <div className="flex items-center">
                                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 mr-4 group-hover:bg-green-600 group-hover:text-white transition">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                    </div>
                                    <span className="font-bold text-gray-700 group-hover:text-green-900">Cash Payment</span>
                                </div>
                                <span className="text-xs text-gray-400">At Garage Counter</span>
                            </button>
                        </div>

                        <div className="mt-8 text-center text-xs text-gray-400">
                            Secure Payment Gateway Encrypted
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toast.visible && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, visible: false })}
                />
            )}

            {/* Print Styles */}
            <style>{`
                @media print {
                    @page { margin: 0; }
                    body { background: white; }
                    .print:hidden { display: none; }
                    nav { display: none; }
                    #bill-content { box-shadow: none; border: none; margin: 0; max-width: 100%; padding: 40px; }
                    .toast { display: none; } /* Hide toast in print */
                }
            `}</style>
        </div>
    );
};

export default BillPage;
