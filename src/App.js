import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:8080';

function App() {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [role, setRole] = useState(localStorage.getItem('role'));
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (token) {
            setError('');
            setLoading(true);
            axios.get(`${API_URL}/api/books`, {
                headers: { Authorization: `Bearer ${token}` }
            })
                .then(response => setBooks(response.data))
                .catch(err => setError('Failed to fetch books.'))
                .finally(() => setLoading(false));
        }
    }, [token]);

    const handleLogin = (username, password) => {
        setError('');
        axios.post(`${API_URL}/login`, { username, password })
            .then(response => {
                const { token, role } = response.data;
                localStorage.setItem('token', token);
                localStorage.setItem('role', role);
                setToken(token);
                setRole(role);
            })
            .catch(err => setError('Invalid username or password.'));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setToken(null);
        setRole(null);
        setBooks([]);
    };

    const handleAddBook = (title, author) => {
        axios.post(`${API_URL}/api/books`, { title, author }, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(response => setBooks([...books, response.data]))
            .catch(err => setError('Failed to add book.'));
    };

    const handleDeleteBook = (id) => {
        axios.delete(`${API_URL}/api/books/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(() => setBooks(books.filter(book => book.id !== id)))
            .catch(err => setError('Permission denied. Only admins can delete.'));
    };

    return (
        <div className="container">
            <h1>Book Library</h1>
            {error && <p className="error">{error}</p>}

            {!token ? (
                <LoginForm onLogin={handleLogin} />
            ) : (
                <div>
                    <BookForm onAddBook={handleAddBook} />
                    {loading ? <p>Loading...</p> :
                        <BookList books={books} role={role} onDelete={handleDeleteBook} />
                    }
                    <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </div>
            )}
        </div>
    );
}

function LoginForm({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onLogin(username, password);
    };

    return (
        <form onSubmit={handleSubmit}>
            <h2>Login</h2>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" required />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required />
            <button type="submit">Login</button>
        </form>
    );
}

function BookForm({ onAddBook }) {
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onAddBook(title, author);
        setTitle('');
        setAuthor('');
    };

    return (
        <form onSubmit={handleSubmit}>
            <h2>Add a Book</h2>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" required />
            <input type="text" value={author} onChange={e => setAuthor(e.target.value)} placeholder="Author" required />
            <button type="submit">Add Book</button>
        </form>
    );
}

function BookList({ books, role, onDelete }) {
    return (
        <div>
            <h2>Book List</h2>
            <ul>
                {books.map(book => (
                    <li key={book.id}>
                        <span>{book.title} by <em>{book.author}</em></span>
                        {role === 'admin' && (
                            <button className="delete-btn" onClick={() => onDelete(book.id)}>Delete</button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default App;