import React from 'react';
import { Link, NavLink } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="navbar">
      <h1>Мой Магазин</h1>
      <ul>
        <li><NavLink to="/" end>Главная</NavLink></li>
        <li><NavLink to="/about">О нас</NavLink></li>
        <li><NavLink to="/products">Товары</NavLink></li>
        <li><NavLink to="/contact">Контакты</NavLink></li>
      </ul>
    </nav>
  );
};

export default Navbar;