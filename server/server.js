const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const app = express();
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(session({ secret: 'sessionsecret', resave: false, saveUninitialized: false }));

// connect to MongoDB
mongoose.connect('mongodb://localhost:27017/hospitaldb')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// models
const User = mongoose.model('User', new mongoose.Schema({
  name: String,
  email: String,
  password: String
}));

const Patient = mongoose.model('Patient', new mongoose.Schema({
  name: String,
  age: Number,
  disease: String,
  createdBy: String
}));

// register
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).send('Missing data');
  const exist = await User.findOne({ email });
  if (exist) return res.status(400).send('User exists');
  const hash = await bcrypt.hash(password, 10);
  await User.create({ name, email, password: hash });
  res.send('Registered');
});

// login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).send('No user');
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).send('Wrong password');
  const token = jwt.sign({ id: user._id }, 'jwtsecret', { expiresIn: '1d' });
  req.session.userId = user._id;
  res.json({ token });
});

// middleware
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).send('No token');
  try {
    const decoded = jwt.verify(token, 'jwtsecret');
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).send('Invalid token');
  }
}

// CRUD
app.post('/api/patients', auth, async (req, res) => {
  const p = await Patient.create({ ...req.body, createdBy: req.userId });
  res.json(p);
});

app.get('/api/patients', auth, async (req, res) => {
  const list = await Patient.find({ createdBy: req.userId });
  res.json(list);
});

app.delete('/api/patients/:id', auth, async (req, res) => {
  await Patient.deleteOne({ _id: req.params.id, createdBy: req.userId });
  res.send('Deleted');
});

app.listen(5000, () => console.log('Server running on http://localhost:5000'));
