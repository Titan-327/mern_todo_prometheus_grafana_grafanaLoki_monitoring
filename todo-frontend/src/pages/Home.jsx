import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';

const Home = () => {
    const [todos, setTodos] = useState([]);
    const [formData, setFormData] = useState({ title: '', body: '' });
    const [editId, setEditId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return navigate('/signin');
        fetchTodos();
    }, [navigate]);

    const fetchTodos = async () => {
        try {
            const res = await axios.get('/todos');
            setTodos(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await axios.put(`/todos/${editId}`, formData);
                setEditId(null);
            } else {
                await axios.post('/todos', formData);
            }
            setFormData({ title: '', body: '' });
            fetchTodos();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteTodo = async (id) => {
        try {
            await axios.delete(`/todos/${id}`);
            fetchTodos();
        } catch (err) {
            console.error(err);
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
        try {
            await axios.patch(`/todos/${id}/status`, { status: newStatus });
            fetchTodos();
        } catch (err) {
            console.error(err);
        }
    };

    const startEdit = (todo) => {
        setFormData({ title: todo.title, body: todo.body });
        setEditId(todo._id);
    };

    return (
        <div className="max-w-2xl mx-auto">
            {/* Form Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
                <h3 className="text-xl font-bold mb-4 text-gray-700">{editId ? 'Update Todo' : 'Create a New Todo'}</h3>
                <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
                    <input 
                        type="text" placeholder="Task Title" value={formData.title} 
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })} required 
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <textarea 
                        placeholder="Task Details..." value={formData.body} rows="3"
                        onChange={(e) => setFormData({ ...formData, body: e.target.value })} required 
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    <div className="flex gap-2 mt-2">
                        <button type="submit" className="flex-1 bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            {editId ? 'Update Todo' : 'Add Todo'}
                        </button>
                        {editId && (
                            <button 
                                type="button" 
                                onClick={() => { setEditId(null); setFormData({ title: '', body: '' }) }}
                                className="flex-1 bg-gray-500 text-white font-semibold py-2 rounded-lg hover:bg-gray-600 transition-colors"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Todos List Section */}
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Your Tasks</h3>
            <div className="flex flex-col gap-4">
                {todos.length === 0 ? (
                    <p className="text-gray-500 text-center italic">No tasks yet. Create one above!</p>
                ) : (
                    todos.map(todo => (
                        <div 
                            key={todo._id} 
                            className={`p-5 rounded-xl shadow-sm border transition-all ${
                                todo.status === 'completed' 
                                ? 'bg-green-50 border-green-200' 
                                : 'bg-white border-gray-200 hover:shadow-md'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h4 className={`text-xl font-bold ${todo.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                                    {todo.title}
                                </h4>
                                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                    todo.status === 'completed' ? 'bg-green-200 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                    {todo.status.charAt(0).toUpperCase() + todo.status.slice(1)}
                                </span>
                            </div>
                            
                            <p className={`mb-4 ${todo.status === 'completed' ? 'text-gray-400' : 'text-gray-600'}`}>
                                {todo.body}
                            </p>
                            
                            <div className="flex flex-wrap gap-2">
                                <button 
                                    onClick={() => toggleStatus(todo._id, todo.status)}
                                    className={`px-3 py-1.5 rounded-md text-sm font-medium text-white transition-colors ${
                                        todo.status === 'pending' 
                                        ? 'bg-green-500 hover:bg-green-600' 
                                        : 'bg-gray-500 hover:bg-gray-600'
                                    }`}
                                >
                                    {todo.status === 'pending' ? 'Mark Completed' : 'Mark Pending'}
                                </button>
                                <button 
                                    onClick={() => startEdit(todo)}
                                    className="px-3 py-1.5 bg-indigo-500 text-white rounded-md text-sm font-medium hover:bg-indigo-600 transition-colors"
                                >
                                    Edit
                                </button>
                                <button 
                                    onClick={() => deleteTodo(todo._id)} 
                                    className="px-3 py-1.5 bg-red-500 text-white rounded-md text-sm font-medium hover:bg-red-600 transition-colors ml-auto"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Home;