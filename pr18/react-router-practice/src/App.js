import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Home from './components/pages/Home';
import About from './components/pages/About';
import Products from './components/pages/Products';
import ProductDetail from './components/pages/ProductDetail';
import Contact from './components/pages/Contact';
import ContactSuccess from './components/pages/ContactSuccess';
import NotFound from './components/pages/NotFound';
import ProtectedRoute from './components/routes/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/contact/success" element={<ContactSuccess />} />

            {/* Пример защищённого маршрута */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute isAuthenticated={false}>
                  <div>
                    <h2>Админ-панель</h2>
                    <p>Доступ только для авторизованных пользователей.</p>
                  </div>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;