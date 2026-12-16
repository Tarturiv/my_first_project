import React from 'react';
import UserRegistrationForm from './UserRegistrationForm';
import UserRegistrationFormWithValidation from './UserRegistrationFormWithValidation';
import ContactFormUncontrolled from './ContactFormUncontrolled';

function App() {
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 20 }}>
      <h1>Практическая работа №17: Формы в React</h1>

      <section>
        <UserRegistrationForm />
        <hr />
      </section>

      <section>
        <UserRegistrationFormWithValidation />
        <hr />
      </section>

      <section>
        <ContactFormUncontrolled />
      </section>
    </div>
  );
}

export default App;