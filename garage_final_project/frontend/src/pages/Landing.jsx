import { Link } from 'react-router-dom';

const Landing = () => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-gray-900">
            {/* Background Image/Gradient */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-800 opacity-90"></div>
                {/* Abstract lighting effects */}
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-600/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse animation-delay-2000"></div>
            </div>

            <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                <div className="mb-8 animate-fade-in-up">
                    {/* Logo Container with Glow */}
                    <div className="relative inline-block group">
                        <img
                            src="/logo.png"
                            alt="Garage Guru Logo"
                            className="relative w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 object-contain drop-shadow-2xl mx-auto transform transition duration-500 hover:scale-105"
                        />
                    </div>
                </div>

                <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight animate-fade-in-up animation-delay-200">
                    Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">GarageGuru</span>
                </h1>

                <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up animation-delay-400">
                    The ultimate platform for seamless garage management and premium vehicle services. Experience the future of auto care today.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up animation-delay-600">
                    <Link
                        to="/login"
                        className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-lg font-bold rounded-full shadow-lg hover:shadow-blue-500/50 hover:scale-105 transition-all duration-300 w-full sm:w-auto"
                    >
                        Login
                    </Link>
                    <Link
                        to="/register"
                        className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white text-lg font-bold rounded-full shadow-lg hover:bg-white/20 transition-all duration-300 w-full sm:w-auto"
                    >
                        Create Account
                    </Link>
                </div>
            </div>

            {/* Footer */}
            <div className="absolute bottom-6 text-gray-500 text-sm">
                &copy; {new Date().getFullYear()} GarageGuru. All rights reserved.
            </div>
        </div>
    );
};

export default Landing;
