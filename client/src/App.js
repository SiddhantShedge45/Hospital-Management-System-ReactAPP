import React, { useState, useEffect } from 'react';
import axios from 'axios';

axios.defaults.baseURL = 'http://localhost:5000/api';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [patients, setPatients] = useState([]);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [disease, setDisease] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [nameReg, setNameReg] = useState('');
  const [emailReg, setEmailReg] = useState('');
  const [pwReg, setPwReg] = useState('');

  const headers = token ? { Authorization: 'Bearer ' + token } : {};

  const load = async () => {
    const res = await axios.get('/patients', { headers });
    setPatients(res.data);
  };

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      load();
    }
  }, [token]);

  const register = async () => {
    await axios.post('/register', { name: nameReg, email: emailReg, password: pwReg });
    alert('Registered!');
  };

  const login = async () => {
    const res = await axios.post('/login', { email, password: pw });
    setToken(res.data.token);
  };

  const add = async () => {
    await axios.post('/patients', { name, age: Number(age), disease }, { headers });
    setName(''); setAge(''); setDisease(''); load();
  };

  const del = async (id) => {
    await axios.delete('/patients/' + id, { headers });
    load();
  };

  if (!token) return (
    <div>
      <h3>Register</h3>
      <input placeholder='name' onChange={e => setNameReg(e.target.value)} />
      <input placeholder='email' onChange={e => setEmailReg(e.target.value)} />
      <input placeholder='password' onChange={e => setPwReg(e.target.value)} />
      <button onClick={register}>Register</button>

      <h3>Login</h3>
      <input placeholder='email' onChange={e => setEmail(e.target.value)} />
      <input placeholder='password' onChange={e => setPw(e.target.value)} />
      <button onClick={login}>Login</button>
    </div>
  );

  return (
    <div>
      <button onClick={() => { setToken(null); localStorage.removeItem('token'); }}>Logout</button>
      <h3>Add Patient</h3>
      <input placeholder='name' value={name} onChange={e => setName(e.target.value)} />
      <input placeholder='age' value={age} onChange={e => setAge(e.target.value)} />
      <input placeholder='disease' value={disease} onChange={e => setDisease(e.target.value)} />
      <button onClick={add}>Add</button>

      <h3>Patients</h3>
      <ul>
        {patients.map(p => (
          <li key={p._id}>{p.name} ({p.age}) - {p.disease}
            <button onClick={() => del(p._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
