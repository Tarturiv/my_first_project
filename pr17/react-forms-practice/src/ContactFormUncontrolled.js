import React, { useRef } from 'react';

function ContactFormUncontrolled() {
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
      name: nameRef.current.value,
      email: emailRef.current.value,
      message: messageRef.current.value,
    };

    console.log('Данные обратной связи:', data);
    alert('Сообщение отправлено!');

    // Очистка формы через DOM
    e.target.reset();
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Обратная связь (неуправляемая форма)</h2>

      <div>
        <label>Имя:</label>
        <input type="text" ref={nameRef} defaultValue="" />
      </div>

      <div>
        <label>Email:</label>
        <input type="email" ref={emailRef} defaultValue="" />
      </div>

      <div>
        <label>Сообщение:</label>
        <textarea ref={messageRef} defaultValue="" />
      </div>

      <button type="submit">Отправить</button>
    </form>
  );
}

export default ContactFormUncontrolled;