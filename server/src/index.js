// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const connectDB = require('./config/db');
// const authRoutes = require('./routes/auth');
// const interviewRoutes = require('./routes/interview');

// // const resumeRoutes = require('./routes/resume');
// // app.use("/api/resume", resumeRoutes);


// require('dotenv').config();

// connectDB();
// const app = express();

// // 1. Global Middleware
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // 2. Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/interviews', interviewRoutes);
// //app.use('/api/resume', resumeRoutes);

// const PORT = process.env.PORT || 5000;
// app.get('/', (req, res) => {
//   res.send('backend is running !');
// });

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const interviewRoutes = require('./routes/interview');
const resumeRoutes = require('./routes/resume');

require('dotenv').config();

const app = express();
connectDB();

// 1. Global Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Routes
app.use('/api/auth', authRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/resume', resumeRoutes);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
    res.send('backend is running !');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});