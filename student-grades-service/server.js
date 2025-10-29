const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3002;

let grades = [
  { studentId: 1, subject: 'Math', grade: 'A' },
  { studentId: 1, subject: 'Science', grade: 'B' },
  { studentId: 2, subject: 'Math', grade: 'A-' },
  { studentId: 2, subject: 'Science', grade: 'B+' }
];

// GET /grades/:studentId - Get grades for a student and fetch student info via curl-like request
app.get('/grades/:studentId', async (req, res) => {
  const studentId = parseInt(req.params.studentId);
  const studentGrades = grades.filter(g => g.studentId === studentId);

  try {
    // Simulate curl: fetch student info from info service
    const infoServiceUrl = process.env.INFO_SERVICE_URL || 'http://localhost:3001';
    const response = await axios.get(`${infoServiceUrl}/students`);
    const students = response.data;
    const student = students.find(s => s.id === studentId);

    if (student) {
      res.json({
        student: student,
        grades: studentGrades
      });
    } else {
      res.status(404).json({ error: 'Student not found' });
    }
  } catch (error) {
    console.error('Error fetching student info:', error.message);
    res.status(500).json({ error: 'Failed to fetch student info' });
  }
});

app.listen(PORT, () => {
  console.log(`Student Grades Service running on port ${PORT}`);
});
