import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/signin');
    };

    return (
        <nav className="bg-blue-600 text-white shadow-md">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight">Todo MERN</h2>
                <div>
                    {token ? (
                        <div className="flex items-center gap-4">
                            <Link to="/" className="hover:text-blue-200 transition-colors">Dashboard</Link>
                            <button 
                                onClick={handleLogout}
                                className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-md transition-colors font-medium"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/signin" className="hover:text-blue-200 font-medium transition-colors">Sign In</Link>
                            <Link to="/signup" className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-md transition-colors font-medium">Sign Up</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;