const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const certificatesRoute = require('./routes/certificates');
const statsRoute = require('./routes/stats');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/certificates', certificatesRoute);
app.use('/api/stats', statsRoute);

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use(errorHandler);

// ✅ Server आधी start करा — Render ला PORT मिळणे गरजेचे आहे
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// ✅ MongoDB नंतर connect करा
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected');

    const Certificate = require('./models/Certificate');
    const count = await Certificate.countDocuments();

    if (count === 0) {
      await Certificate.insertMany([
        {
          certId: 'CC-2025-001',
          name: 'Shubham Shivaji Rajdev',
          course: 'BSc Computer Science',
          institute: 'Arts, Commerce & Science College, Sonai',
          year: '2025',
          grade: 'A+',
          type: 'Degree Certificate'
        },
        {
          certId: 'CC-2025-002',
          name: 'Omkar Gangaram Helade',
          course: 'BSc Computer Science',
          institute: 'Arts, Commerce & Science College, Sonai',
          year: '2025',
          grade: 'A',
          type: 'Degree Certificate'
        },
        {
          certId: 'CC-2025-003',
          name: 'Priya Sharma',
          course: 'Python Programming',
          institute: 'TechAcademy Pune',
          year: '2025',
          grade: '85%',
          type: 'Training Certificate'
        }
      ]);
      console.log('Demo data seeded');
    }
  })
  .catch(err => {
    // ✅ Server बंद करू नका — MongoDB error आली तरी server चालू राहतो
    console.error('MongoDB connection error:', err.message);
  });