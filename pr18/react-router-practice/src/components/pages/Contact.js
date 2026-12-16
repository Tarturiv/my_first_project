import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Contact = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    subject: 'general',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Данные формы:', formData);

    // Программная навигация после успешной отправки
    navigate('/contact/success', {
      state: {
        message: 'Ваше сообщение успешно отправлено!',
        formData,
      },
    });
  };

  return (
    <div>
      <h2>Свяжитесь с нами</h2>

      <form onSubmit={handleSubmit} style={{ maxWidth: '500px' }}>
        <div className="form-group">
          <label>
            Имя:
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <div className="form-group">
          <label>
            Email:
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <div className="form-group">
          <label>
            Тема:
            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
            >
              <option value="general">Общий вопрос</option>
              <option value="support">Техническая поддержка</option>
              <option value="sales">Вопросы по продажам</option>
              <option value="feedback">Обратная связь</option>
            </select>
          </label>
        </div>

        <div className="form-group">
          <label>
            Сообщение:
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows="5"
            />
          </label>
        </div>

        <button type="submit" className="btn">
          Отправить сообщение
        </button>
      </form>
    </div>
  );
};

export default Contact;