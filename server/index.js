import express from 'express';
import cors from 'cors';
import pg from 'pg';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;

if (!process.env.JWT_SECRET) {
  console.warn('⚠️  WARNING: JWT_SECRET environment variable not set!');
  console.warn('⚠️  Using default secret for development ONLY.');
  console.warn('⚠️  Set JWT_SECRET in production environment!');
}

const JWT_SECRET = process.env.JWT_SECRET || 'mims_dev_secret_NOT_FOR_PRODUCTION';

app.use(cors());
app.use(express.json());

const authenticateToken = (req, res, next) => {
  const publicPaths = ['/api/auth/login', '/api/auth/init-admin', '/api/health'];
  
  if (publicPaths.includes(req.path)) {
    return next();
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
    req.user = user;
    next();
  });
};

const uploadsDir = join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  max: 20,
});

// Add error handler for pool
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Initialize database with retry logic
async function initializeDatabase() {
  const maxRetries = 3;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      console.log(`Database connection attempt ${attempt + 1}/${maxRetries}...`);
      
      await pool.query(`CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        full_name VARCHAR(200) NOT NULL,
        email VARCHAR(100),
        phone VARCHAR(50),
        specialization VARCHAR(100),
        role VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`);

      await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(100), ADD COLUMN IF NOT EXISTS phone VARCHAR(50), ADD COLUMN IF NOT EXISTS specialization VARCHAR(100);`);

      const checkPersonnel = await pool.query('SELECT COUNT(*) FROM users WHERE role != $1', ['patient']);
      if (parseInt(checkPersonnel.rows[0].count) === 0) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await pool.query(
          'INSERT INTO users (full_name, username, password, email, phone, role, specialization) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          ['Admin', 'admin', hashedPassword, 'admin@school.edu', '+63-999-000-0000', 'admin', 'Administration']
        );
      }

      await pool.query(`CREATE TABLE IF NOT EXISTS patients (id SERIAL PRIMARY KEY, patient_id VARCHAR(50) UNIQUE NOT NULL, first_name VARCHAR(100) NOT NULL, last_name VARCHAR(100) NOT NULL, date_of_birth DATE NOT NULL, gender VARCHAR(20), contact_number VARCHAR(50), email VARCHAR(100), address TEXT, emergency_contact VARCHAR(100), emergency_number VARCHAR(50), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS doctors (id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id), specialization VARCHAR(100) NOT NULL, license_number VARCHAR(100), available_days TEXT, available_hours TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS medical_templates (id SERIAL PRIMARY KEY, name VARCHAR(200) NOT NULL, description TEXT, template_type VARCHAR(100) NOT NULL, fields JSONB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS medical_records (id SERIAL PRIMARY KEY, patient_id INTEGER REFERENCES patients(id), doctor_id INTEGER REFERENCES doctors(id), template_id INTEGER REFERENCES medical_templates(id), record_data JSONB NOT NULL, record_date DATE NOT NULL, notes TEXT, attachments TEXT[], created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS checkup_types (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, description TEXT, required_fields JSONB, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS appointments (id SERIAL PRIMARY KEY, patient_id INTEGER REFERENCES patients(id), doctor_id INTEGER REFERENCES doctors(id), checkup_type_id INTEGER REFERENCES checkup_types(id), appointment_date DATE NOT NULL, appointment_time TIME NOT NULL, status VARCHAR(50) DEFAULT 'scheduled', notes TEXT, source VARCHAR(50) DEFAULT 'manual', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS waiting_list (id SERIAL PRIMARY KEY, patient_id INTEGER REFERENCES patients(id), checkup_type_id INTEGER REFERENCES checkup_types(id), preferred_date DATE, status VARCHAR(50) DEFAULT 'waiting', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS free_checkup_schedules (id SERIAL PRIMARY KEY, checkup_type_id INTEGER REFERENCES checkup_types(id), schedule_date DATE NOT NULL, schedule_time TIME NOT NULL, available_slots INTEGER NOT NULL, announcement TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS news_posts (id SERIAL PRIMARY KEY, title VARCHAR(300) NOT NULL, content TEXT NOT NULL, source VARCHAR(100), fb_post_id VARCHAR(200), posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

      await pool.query(`CREATE TABLE IF NOT EXISTS doctor_availability (id SERIAL PRIMARY KEY, doctor_id INTEGER REFERENCES users(id) ON DELETE CASCADE, date DATE NOT NULL, start_time TIME DEFAULT '09:00', end_time TIME DEFAULT '17:00', is_available BOOLEAN DEFAULT true, notes TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(doctor_id, date));`);

      console.log('✓ Database tables initialized successfully');
      return;
    } catch (error) {
      console.error(`Attempt ${attempt + 1} failed:`, error.message);
      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
  }
  throw new Error('Database initialization failed after retries');
}

initializeDatabase().catch(err => console.error('Database initialization error:', err));

app.use(authenticateToken);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'MIMS API is running' });
});

app.get('/api/stats', async (req, res) => {
  try {
    const [patients, records, appointments, waiting] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM patients'),
      pool.query('SELECT COUNT(*) FROM medical_records'),
      pool.query('SELECT COUNT(*) FROM appointments WHERE appointment_date >= CURRENT_DATE'),
      pool.query('SELECT COUNT(*) FROM waiting_list WHERE status = $1', ['waiting'])
    ]);
    
    res.json({
      totalPatients: parseInt(patients.rows[0].count),
      totalRecords: parseInt(records.rows[0].count),
      upcomingAppointments: parseInt(appointments.rows[0].count),
      waitingList: parseInt(waiting.rows[0].count)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only administrators can create new users' });
    }
    
    const { username, password, full_name, role } = req.body;
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      `INSERT INTO users (username, password, full_name, role)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [username, hashedPassword, full_name, role || 'staff']
    );
    
    const user = result.rows[0];
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/init-admin', async (req, res) => {
  try {
    const existingAdmin = await pool.query('SELECT * FROM users WHERE role = $1', ['admin']);
    
    if (existingAdmin.rows.length > 0) {
      return res.status(400).json({ error: 'Admin user already exists' });
    }
    
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const result = await pool.query(
      `INSERT INTO users (username, password, full_name, role)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      ['admin', hashedPassword, 'System Administrator', 'admin']
    );
    
    res.json({
      success: true,
      message: 'Admin user created successfully',
      username: 'admin'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/patients', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM patients ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/patients', async (req, res) => {
  try {
    const { patient_id, first_name, last_name, date_of_birth, gender, contact_number, email, address, emergency_contact, emergency_number } = req.body;
    const result = await pool.query(
      `INSERT INTO patients (patient_id, first_name, last_name, date_of_birth, gender, contact_number, email, address, emergency_contact, emergency_number)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [patient_id, first_name, last_name, date_of_birth, gender, contact_number, email, address, emergency_contact, emergency_number]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const patient = await pool.query('SELECT * FROM patients WHERE id = $1', [id]);
    const records = await pool.query(
      `SELECT mr.*, mt.name as template_name, u.full_name as doctor_name 
       FROM medical_records mr
       LEFT JOIN medical_templates mt ON mr.template_id = mt.id
       LEFT JOIN doctors d ON mr.doctor_id = d.id
       LEFT JOIN users u ON d.user_id = u.id
       WHERE mr.patient_id = $1
       ORDER BY mr.record_date DESC`,
      [id]
    );
    const appointments = await pool.query(
      `SELECT a.*, ct.name as checkup_name, u.full_name as doctor_name
       FROM appointments a
       LEFT JOIN checkup_types ct ON a.checkup_type_id = ct.id
       LEFT JOIN doctors d ON a.doctor_id = d.id
       LEFT JOIN users u ON d.user_id = u.id
       WHERE a.patient_id = $1
       ORDER BY a.appointment_date DESC`,
      [id]
    );
    res.json({
      patient: patient.rows[0],
      records: records.rows,
      appointments: appointments.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/templates', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM medical_templates ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/templates', async (req, res) => {
  try {
    const { name, description, template_type, fields } = req.body;
    const result = await pool.query(
      `INSERT INTO medical_templates (name, description, template_type, fields)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, description, template_type, JSON.stringify(fields)]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/medical-records', async (req, res) => {
  try {
    const { patient_id, doctor_id, template_id, record_data, record_date, notes, attachments } = req.body;
    const result = await pool.query(
      `INSERT INTO medical_records (patient_id, doctor_id, template_id, record_data, record_date, notes, attachments)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [patient_id, doctor_id, template_id, JSON.stringify(record_data), record_date, notes, attachments]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/appointments', async (req, res) => {
  try {
    const { date, doctor_id, start_date, end_date } = req.query;
    let query = `
      SELECT a.*, 
        p.first_name || ' ' || p.last_name as patient_name,
        p.contact_number,
        ct.name as checkup_name,
        u.full_name as doctor_name
      FROM appointments a
      LEFT JOIN patients p ON a.patient_id = p.id
      LEFT JOIN checkup_types ct ON a.checkup_type_id = ct.id
      LEFT JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users u ON d.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    
    if (date) {
      params.push(date);
      query += ` AND a.appointment_date = $${params.length}`;
    }
    
    if (doctor_id) {
      params.push(doctor_id);
      query += ` AND a.doctor_id = $${params.length}`;
    }
    
    query += ` ORDER BY a.appointment_date, a.appointment_time`;
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/appointments', async (req, res) => {
  try {
    const { patient_id, doctor_id, checkup_type_id, appointment_date, appointment_time, notes, source } = req.body;
    const result = await pool.query(
      `INSERT INTO appointments (patient_id, doctor_id, checkup_type_id, appointment_date, appointment_time, notes, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [patient_id, doctor_id, checkup_type_id, appointment_date, appointment_time, notes, source || 'manual']
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (status === 'cancelled') {
      const waitingResult = await pool.query(
        `SELECT wl.*, a.doctor_id, a.appointment_date, a.appointment_time
         FROM waiting_list wl
         JOIN appointments a ON a.id = $1
         WHERE wl.checkup_type_id = (SELECT checkup_type_id FROM appointments WHERE id = $1)
         AND wl.status = 'waiting'
         ORDER BY wl.created_at
         LIMIT 1`,
        [id]
      );
      
      if (waitingResult.rows.length > 0) {
        const waiting = waitingResult.rows[0];
        await pool.query(
          `INSERT INTO appointments (patient_id, doctor_id, checkup_type_id, appointment_date, appointment_time, status, source)
           VALUES ($1, $2, $3, $4, $5, 'scheduled', 'waiting_list')`,
          [waiting.patient_id, waiting.doctor_id, waiting.checkup_type_id, waiting.appointment_date, waiting.appointment_time]
        );
        await pool.query(`UPDATE waiting_list SET status = 'scheduled' WHERE id = $1`, [waiting.id]);
      }
    }
    
    const result = await pool.query(
      `UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/checkup-types', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM checkup_types ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/checkup-types', async (req, res) => {
  try {
    const { name, description, required_fields } = req.body;
    const result = await pool.query(
      `INSERT INTO checkup_types (name, description, required_fields)
       VALUES ($1, $2, $3) RETURNING *`,
      [name, description, JSON.stringify(required_fields)]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get doctors from personnel (users with role='doctor')
app.get('/api/doctors', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, full_name, specialization FROM users WHERE role = $1 ORDER BY full_name', ['doctor']);
    res.json(result.rows);
  } catch (error) {
    console.error('Error loading doctors:', error);
    res.status(500).json({ error: error.message });
  }
});

// Legacy doctors endpoint (keeping for backward compatibility)
app.get('/api/doctors-legacy', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, u.full_name, u.username 
       FROM doctors d
       JOIN users u ON d.user_id = u.id
       ORDER BY u.full_name`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/waiting-list', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT wl.*, 
        p.first_name || ' ' || p.last_name as patient_name,
        p.contact_number,
        ct.name as checkup_name
       FROM waiting_list wl
       JOIN patients p ON wl.patient_id = p.id
       JOIN checkup_types ct ON wl.checkup_type_id = ct.id
       WHERE wl.status = 'waiting'
       ORDER BY wl.created_at`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/waiting-list', async (req, res) => {
  try {
    const { patient_id, checkup_type_id, preferred_date } = req.body;
    const result = await pool.query(
      `INSERT INTO waiting_list (patient_id, checkup_type_id, preferred_date)
       VALUES ($1, $2, $3) RETURNING *`,
      [patient_id, checkup_type_id, preferred_date]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/free-checkups', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT fcs.*, ct.name as checkup_name
       FROM free_checkup_schedules fcs
       JOIN checkup_types ct ON fcs.checkup_type_id = ct.id
       WHERE fcs.schedule_date >= CURRENT_DATE
       ORDER BY fcs.schedule_date, fcs.schedule_time`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/free-checkups', async (req, res) => {
  try {
    const { checkup_type_id, schedule_date, schedule_time, available_slots, announcement } = req.body;
    const result = await pool.query(
      `INSERT INTO free_checkup_schedules (checkup_type_id, schedule_date, schedule_time, available_slots, announcement)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [checkup_type_id, schedule_date, schedule_time, available_slots, announcement]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/news', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM news_posts ORDER BY posted_at DESC LIMIT 20');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/news', async (req, res) => {
  try {
    const { title, content, source, fb_post_id } = req.body;
    const result = await pool.query(
      `INSERT INTO news_posts (title, content, source, fb_post_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [title, content, source, fb_post_id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/upload-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    res.json({ 
      filename: req.file.filename,
      path: req.file.path,
      message: 'Image uploaded successfully. OCR processing will be available when OpenAI API is configured.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/google-form-import', async (req, res) => {
  try {
    const { appointments } = req.body;
    const inserted = [];
    
    for (const appt of appointments) {
      const result = await pool.query(
        `INSERT INTO appointments (patient_id, doctor_id, checkup_type_id, appointment_date, appointment_time, notes, source)
         VALUES ($1, $2, $3, $4, $5, $6, 'google_form') RETURNING *`,
        [appt.patient_id, appt.doctor_id, appt.checkup_type_id, appt.appointment_date, appt.appointment_time, appt.notes]
      );
      inserted.push(result.rows[0]);
    }
    
    res.json({ message: `${inserted.length} appointments imported successfully`, appointments: inserted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/medical-records', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM medical_records ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/patients/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM patients WHERE id = $1 RETURNING *', [req.params.id]);
    res.json({ success: true, message: 'Patient deleted', patient: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/medical-records/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM medical_records WHERE id = $1 RETURNING *', [req.params.id]);
    res.json({ success: true, message: 'Record deleted', record: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/news/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM news_posts WHERE id = $1 RETURNING *', [req.params.id]);
    res.json({ success: true, message: 'News post deleted', news: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/templates/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM medical_templates WHERE id = $1 RETURNING *', [req.params.id]);
    res.json({ success: true, message: 'Template deleted', template: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/checkup-types/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM checkup_types WHERE id = $1 RETURNING *', [req.params.id]);
    res.json({ success: true, message: 'Checkup type deleted', checkup: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/free-checkups/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM free_checkup_schedules WHERE id = $1 RETURNING *', [req.params.id]);
    res.json({ success: true, message: 'Free checkup schedule deleted', checkup: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/waiting-list/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM waiting_list WHERE id = $1 RETURNING *', [req.params.id]);
    res.json({ success: true, message: 'Waiting list entry deleted', entry: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/appointments/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM appointments WHERE id = $1 RETURNING *', [req.params.id]);
    res.json({ success: true, message: 'Appointment deleted', appointment: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MIMS Server running on port ${PORT}`);
});

// Personnel Management Endpoints
app.get('/api/personnel', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, full_name, username, email, phone, role, specialization, created_at FROM users WHERE role != $1 ORDER BY created_at DESC', ['patient']);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching personnel:', error);
    res.status(500).json({ message: 'Error fetching personnel' });
  }
});

app.post('/api/personnel', async (req, res) => {
  try {
    const { full_name, username, password, email, phone, role, specialization } = req.body;
    if (!full_name || !username || !password) {
      return res.status(400).json({ message: 'Name, username, and password required' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (full_name, username, password, email, phone, role, specialization) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [full_name, username, hashedPassword, email || null, phone || null, role || 'staff', specialization || null]
    );
    res.json({ success: true, message: 'Staff member added successfully', user: result.rows[0] });
  } catch (error) {
    console.error('Error adding personnel:', error);
    if (error.code === '23505') {
      res.status(400).json({ message: 'Username already exists' });
    } else {
      res.status(500).json({ message: 'Error adding personnel' });
    }
  }
});

app.put('/api/personnel/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email, phone, role, specialization } = req.body;
    const result = await pool.query(
      'UPDATE users SET full_name = $1, email = $2, phone = $3, role = $4, specialization = $5 WHERE id = $6 RETURNING *',
      [full_name, email || null, phone || null, role, specialization || null, id]
    );
    res.json({ success: true, message: 'Staff member updated successfully', user: result.rows[0] });
  } catch (error) {
    console.error('Error updating personnel:', error);
    res.status(500).json({ message: 'Error updating staff member' });
  }
});

app.delete('/api/personnel/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM users WHERE id = $1 AND role != $2', [id, 'patient']);
    res.json({ success: true, message: 'Staff member removed' });
  } catch (error) {
    console.error('Error deleting personnel:', error);
    res.status(500).json({ message: 'Error removing staff member' });
  }
});

// Doctor Availability Endpoints
app.get('/api/doctor-availability/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const currentMonth = new Date();
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).toISOString().split('T')[0];
    const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).toISOString().split('T')[0];
    
    const result = await pool.query(
      'SELECT * FROM doctor_availability WHERE doctor_id = $1 AND date BETWEEN $2 AND $3 ORDER BY date',
      [doctorId, monthStart, monthEnd]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching availability:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/doctor-availability', async (req, res) => {
  try {
    const { doctor_id, date, start_time, end_time, is_available, notes } = req.body;
    
    const result = await pool.query(
      `INSERT INTO doctor_availability (doctor_id, date, start_time, end_time, is_available, notes) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (doctor_id, date) DO UPDATE SET 
       start_time = $3, end_time = $4, is_available = $5, notes = $6
       RETURNING *`,
      [doctor_id, date, start_time, end_time, is_available, notes]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error saving availability:', error);
    res.status(500).json({ error: error.message });
  }
});
