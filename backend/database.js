const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, process.env.DB_FILE || './healnova.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log(`[HealNova] Connected to SQLite database at ${dbPath}`);
  }
});

// Helper for promise queries
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Initialize schema and seed data
async function initDatabase() {
  await dbRun('PRAGMA foreign_keys = ON;');

  // Users Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT,
      avatar TEXT,
      google_id TEXT,
      otp_code TEXT,
      otp_expiry DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Patients Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      age INTEGER,
      gender TEXT,
      blood_group TEXT,
      emergency_contact_name TEXT,
      emergency_contact_phone TEXT,
      address TEXT,
      allergies TEXT,
      medical_conditions TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Hospitals Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS hospitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      phone TEXT,
      emergency_number TEXT,
      total_beds INTEGER DEFAULT 100,
      available_beds INTEGER DEFAULT 35
    );
  `);

  // Doctors Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      hospital_id INTEGER,
      name TEXT NOT NULL,
      specialization TEXT NOT NULL,
      qualification TEXT,
      experience_years INTEGER,
      phone TEXT,
      email TEXT,
      available_days TEXT,
      shift_timing TEXT,
      consultation_fee REAL DEFAULT 50.0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
    );
  `);

  // Appointments Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER NOT NULL,
      hospital_id INTEGER NOT NULL,
      appointment_date TEXT NOT NULL,
      appointment_time TEXT NOT NULL,
      status TEXT DEFAULT 'scheduled',
      qr_code_token TEXT UNIQUE NOT NULL,
      symptom_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
    );
  `);

  // Medical Records Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS medical_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_name TEXT NOT NULL,
      title TEXT NOT NULL,
      diagnosis TEXT NOT NULL,
      prescription TEXT,
      report_image TEXT,
      record_date TEXT NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Discharge Summaries Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS discharge_summaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      hospital_id INTEGER NOT NULL,
      admission_date TEXT NOT NULL,
      discharge_date TEXT NOT NULL,
      primary_diagnosis TEXT NOT NULL,
      treatment_summary TEXT NOT NULL,
      follow_up_instructions TEXT,
      attending_doctor TEXT NOT NULL,
      status TEXT DEFAULT 'discharged',
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
    );
  `);

  // Products Table (Inventory)
  await dbRun(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      low_stock_threshold INTEGER DEFAULT 15,
      manufacturer TEXT,
      dosage_form TEXT,
      image_url TEXT,
      prescription_required INTEGER DEFAULT 0
    );
  `);

  // Stock Invoices Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS stock_invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_number TEXT UNIQUE NOT NULL,
      supplier_name TEXT NOT NULL,
      total_amount REAL NOT NULL,
      invoice_date TEXT NOT NULL,
      items_summary TEXT NOT NULL,
      created_by TEXT NOT NULL
    );
  `);

  // Pharmacy Orders Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      patient_id INTEGER NOT NULL,
      total_amount REAL NOT NULL,
      items_json TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // SOS Emergency Alerts Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS sos_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      patient_name TEXT NOT NULL,
      patient_phone TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      address TEXT,
      status TEXT DEFAULT 'broadcasted',
      accepted_by_hospital_id INTEGER,
      accepted_by_hospital_name TEXT,
      dispatched_ambulance_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (accepted_by_hospital_id) REFERENCES hospitals(id) ON DELETE SET NULL
    );
  `);

  // Ambulances Fleet Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS ambulances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE,
      hospital_id INTEGER NOT NULL,
      vehicle_number TEXT UNIQUE NOT NULL,
      driver_name TEXT NOT NULL,
      driver_phone TEXT NOT NULL,
      current_lat REAL NOT NULL,
      current_lng REAL NOT NULL,
      status TEXT DEFAULT 'available',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
    );
  `);

  // Driver Licenses AI Verification Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS driver_licenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      license_number TEXT UNIQUE NOT NULL,
      license_photo TEXT NOT NULL,
      verification_status TEXT DEFAULT 'approved',
      verified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Chat Sessions Table (AI Consultations)
  await dbRun(`
    CREATE TABLE IF NOT EXISTS chat_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      specialist_persona TEXT NOT NULL,
      title TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Chat Messages Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      sender TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
    );
  `);

  console.log('[HealNova] Database schema initialized.');

  // Seed default data if empty
  await seedInitialData();
}

async function seedInitialData() {
  const existingUser = await dbGet('SELECT * FROM users LIMIT 1');
  if (existingUser) return; // Already seeded

  console.log('[HealNova] Seeding default database records...');

  const defaultPasswordHash = await bcrypt.hash('Password123!', 10);

  // 1. Seed Default Users
  const users = [
    { email: 'patient@healnova.com', password: defaultPasswordHash, name: 'Sarah Jenkins', role: 'patient', phone: '+1 555-0192', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
    { email: 'staff@healnova.com', password: defaultPasswordHash, name: 'Dr. Marcus Vance', role: 'staff', phone: '+1 555-0184', avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150' },
    { email: 'pharmacy@healnova.com', password: defaultPasswordHash, name: 'Apex Pharmacy', role: 'pharmacy', phone: '+1 555-0177', avatar: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=150' },
    { email: 'admin@healnova.com', password: defaultPasswordHash, name: 'System Administrator', role: 'admin', phone: '+1 555-0100', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
    { email: 'ambulance@healnova.com', password: defaultPasswordHash, name: 'Robert Miller (Ambulance Unit 101)', role: 'ambulance', phone: '+1 555-0911', avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150' }
  ];

  for (const u of users) {
    await dbRun(
      'INSERT INTO users (email, password, name, role, phone, avatar) VALUES (?, ?, ?, ?, ?, ?)',
      [u.email, u.password, u.name, u.role, u.phone, u.avatar]
    );
  }

  const patientUser = await dbGet("SELECT id FROM users WHERE email = 'patient@healnova.com'");

  // 2. Patient Profile
  if (patientUser) {
    await dbRun(
      `INSERT INTO patients (user_id, age, gender, blood_group, emergency_contact_name, emergency_contact_phone, address, allergies, medical_conditions)
       VALUES (?, 29, 'Female', 'O+', 'David Jenkins', '+1 555-9921', '742 Evergreen Terrace, Springfield', 'Penicillin, Peanuts', 'Mild Asthma')`,
      [patientUser.id]
    );
  }

  // 3. Hospitals
  const hospitals = [
    { name: 'HealNova Central Medical Center', location: '100 Healthcare Boulevard, Metro City', phone: '+1 800-HEAL-NOW', emergency_number: '911', total_beds: 250, available_beds: 42 },
    { name: 'St. Jude Children & Family Hospital', location: '45 Sunshine Way, North Hills', phone: '+1 800-ST-JUDE', emergency_number: '911', total_beds: 150, available_beds: 18 },
    { name: 'Cedar Sinai Heart & Care Institute', location: '88 Innovation Parkway, Westside', phone: '+1 800-CEDAR-CARE', emergency_number: '911', total_beds: 180, available_beds: 29 }
  ];

  for (const h of hospitals) {
    await dbRun(
      'INSERT INTO hospitals (name, location, phone, emergency_number, total_beds, available_beds) VALUES (?, ?, ?, ?, ?, ?)',
      [h.name, h.location, h.phone, h.emergency_number, h.total_beds, h.available_beds]
    );
  }

  // 4. Doctors
  const doctors = [
    { name: 'Dr. Marcus Vance', specialization: 'Cardiology', qualification: 'MD, FACC', experience_years: 14, phone: '+1 555-0184', email: 'staff@healnova.com', available_days: 'Mon, Wed, Fri', shift_timing: '08:00 AM - 04:00 PM', consultation_fee: 120.0, hospital_id: 1 },
    { name: 'Dr. Elena Rostova', specialization: 'Dermatology', qualification: 'MD, Board Certified', experience_years: 9, phone: '+1 555-0199', email: 'elena.rostova@healnova.com', available_days: 'Tue, Thu, Sat', shift_timing: '09:00 AM - 05:00 PM', consultation_fee: 95.0, hospital_id: 1 },
    { name: 'Dr. Arthur Pendelton', specialization: 'General Physician', qualification: 'MBBS, MD', experience_years: 18, phone: '+1 555-0162', email: 'arthur.p@healnova.com', available_days: 'Mon, Tue, Wed, Thu, Fri', shift_timing: '07:30 AM - 03:30 PM', consultation_fee: 65.0, hospital_id: 2 },
    { name: 'Dr. Priya Sharma', specialization: 'Pediatrics', qualification: 'MD Pediatrics', experience_years: 11, phone: '+1 555-0133', email: 'priya.sharma@healnova.com', available_days: 'Mon, Wed, Sat', shift_timing: '10:00 AM - 06:00 PM', consultation_fee: 80.0, hospital_id: 2 },
    { name: 'Dr. Chen Wei', specialization: 'Neurology', qualification: 'Ph.D., MD Neurology', experience_years: 16, phone: '+1 555-0155', email: 'chen.wei@healnova.com', available_days: 'Tue, Wed, Fri', shift_timing: '09:00 AM - 05:00 PM', consultation_fee: 150.0, hospital_id: 3 }
  ];

  for (const d of doctors) {
    await dbRun(
      `INSERT INTO doctors (hospital_id, name, specialization, qualification, experience_years, phone, email, available_days, shift_timing, consultation_fee)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [d.hospital_id, d.name, d.specialization, d.qualification, d.experience_years, d.phone, d.email, d.available_days, d.shift_timing, d.consultation_fee]
    );
  }

  // 5. Seed Appointments
  if (patientUser) {
    await dbRun(
      `INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, appointment_time, status, qr_code_token, symptom_notes)
       VALUES (?, 1, 1, '2026-08-12', '10:30 AM', 'scheduled', 'HN-APT-89421', 'Routine annual cardiovascular checkup and ECG test.')`,
      [patientUser.id]
    );

    await dbRun(
      `INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, appointment_time, status, qr_code_token, symptom_notes)
       VALUES (?, 2, 1, '2026-07-20', '02:15 PM', 'completed', 'HN-APT-77319', 'Skin allergy consultation and rash prescription.')`,
      [patientUser.id]
    );
  }

  // 6. Seed Medical Records
  if (patientUser) {
    await dbRun(
      `INSERT INTO medical_records (patient_id, doctor_name, title, diagnosis, prescription, report_image, record_date)
       VALUES (?, 'Dr. Marcus Vance', 'Cardiovascular Screening Report', 'Normal sinus rhythm, mild elevated BP 128/82', 'Amlodipine 5mg once daily, reduce sodium intake', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600', '2026-06-15')`,
      [patientUser.id]
    );

    await dbRun(
      `INSERT INTO medical_records (patient_id, doctor_name, title, diagnosis, prescription, report_image, record_date)
       VALUES (?, 'Dr. Elena Rostova', 'Dermatology Consultation', 'Contact dermatitis on right forearm', 'Hydrocortisone cream 1% twice daily for 7 days', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600', '2026-07-20')`,
      [patientUser.id]
    );
  }

  // 7. Seed Discharge Summaries
  if (patientUser) {
    await dbRun(
      `INSERT INTO discharge_summaries (patient_id, hospital_id, admission_date, discharge_date, primary_diagnosis, treatment_summary, follow_up_instructions, attending_doctor, status)
       VALUES (?, 1, '2026-05-10', '2026-05-13', 'Acute Bronchitis', 'Patient admitted with severe cough and dyspnea. Treated with nebulization, IV antibiotics, and rest. Oxygen levels restored to 99%.', 'Continue oral Amoxicillin for 5 days. Avoid dust exposure and drink warm liquids. Re-visit in 2 weeks.', 'Dr. Arthur Pendelton', 'discharged')`,
      [patientUser.id]
    );
  }

  // 8. Seed Pharmacy Products (Inventory)
  const products = [
    { name: 'Paracetamol 500mg (Panadol)', category: 'Analgesics & Antipyretics', description: 'Effective relief for mild to moderate pain and fever.', price: 4.99, stock_quantity: 120, low_stock_threshold: 20, manufacturer: 'GlaxoSmithKline', dosage_form: 'Tablet', image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', prescription_required: 0 },
    { name: 'Amoxicillin 500mg Capsules', category: 'Antibiotics', description: 'Broad spectrum antibiotic for bacterial infections.', price: 14.50, stock_quantity: 8, low_stock_threshold: 15, manufacturer: 'Pfizer Inc.', dosage_form: 'Capsule', image_url: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=400', prescription_required: 1 },
    { name: 'Omeprazole 20mg (Prilosec)', category: 'Gastrointestinal', description: 'Proton pump inhibitor for acid reflux and stomach ulcers.', price: 18.25, stock_quantity: 45, low_stock_threshold: 10, manufacturer: 'AstraZeneca', dosage_form: 'Capsule', image_url: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=400', prescription_required: 0 },
    { name: 'Atorvastatin 20mg (Lipitor)', category: 'Cardiovascular', description: 'Statin medication to lower blood cholesterol levels.', price: 24.99, stock_quantity: 5, low_stock_threshold: 12, manufacturer: 'Pfizer Inc.', dosage_form: 'Tablet', image_url: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=400', prescription_required: 1 },
    { name: 'Multivitamin Complex + Zinc', category: 'Supplements', description: 'Daily essential vitamins and minerals for immune boosting.', price: 12.99, stock_quantity: 85, low_stock_threshold: 15, manufacturer: 'NatureMade', dosage_form: 'Gummy/Tablet', image_url: 'https://images.unsplash.com/photo-1577401239170-897942555fb3?w=400', prescription_required: 0 },
    { name: 'Cetirizine 10mg (Zyrtec)', category: 'Antihistamines', description: 'Fast 24-hour relief from seasonal allergies and hives.', price: 8.50, stock_quantity: 60, low_stock_threshold: 10, manufacturer: 'McNeil Consumer', dosage_form: 'Tablet', image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', prescription_required: 0 }
  ];

  for (const p of products) {
    await dbRun(
      `INSERT INTO products (name, category, description, price, stock_quantity, low_stock_threshold, manufacturer, dosage_form, image_url, prescription_required)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.name, p.category, p.description, p.price, p.stock_quantity, p.low_stock_threshold, p.manufacturer, p.dosage_form, p.image_url, p.prescription_required]
    );
  }

  // 9. Seed Stock Invoices
  await dbRun(
    `INSERT INTO stock_invoices (invoice_number, supplier_name, total_amount, invoice_date, items_summary, created_by)
     VALUES ('INV-2026-0041', 'PharmaGlobal Wholesale Ltd.', 1420.00, '2026-08-01', '100x Paracetamol 500mg, 50x Omeprazole 20mg, 80x Cetirizine 10mg', 'Apex Pharmacy')`
  );

  // 11. Seed Ambulances Fleet
  const ambUser = await dbGet("SELECT id FROM users WHERE email = 'ambulance@healnova.com'");
  const ambUserId = ambUser ? ambUser.id : null;

  const ambulances = [
    { user_id: ambUserId, hospital_id: 1, vehicle_number: 'AMB-HN-101', driver_name: 'Robert Miller', driver_phone: '+1 555-0911', current_lat: 37.7752, current_lng: -122.4190, status: 'available' },
    { user_id: null, hospital_id: 1, vehicle_number: 'AMB-HN-102', driver_name: 'Samantha Vance', driver_phone: '+1 555-0912', current_lat: 37.7765, current_lng: -122.4180, status: 'available' },
    { user_id: null, hospital_id: 2, vehicle_number: 'AMB-SJ-201', driver_name: 'David G. Hayes', driver_phone: '+1 555-0921', current_lat: 37.7730, current_lng: -122.4210, status: 'available' },
    { user_id: null, hospital_id: 3, vehicle_number: 'AMB-CS-301', driver_name: 'Elena Torres', driver_phone: '+1 555-0931', current_lat: 37.7780, current_lng: -122.4150, status: 'available' }
  ];

  for (const amb of ambulances) {
    await dbRun(
      `INSERT INTO ambulances (user_id, hospital_id, vehicle_number, driver_name, driver_phone, current_lat, current_lng, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [amb.user_id, amb.hospital_id, amb.vehicle_number, amb.driver_name, amb.driver_phone, amb.current_lat, amb.current_lng, amb.status]
    );
  }

  if (ambUserId) {
    await dbRun(
      `INSERT INTO driver_licenses (user_id, license_number, license_photo, verification_status)
       VALUES (?, 'DL-CA-992184', 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400', 'approved')`,
      [ambUserId]
    );
  }

  // 10. Seed AI Consultation Session
  if (patientUser) {
    await dbRun(
      `INSERT INTO chat_sessions (patient_id, specialist_persona, title, created_at, updated_at)
       VALUES (?, 'cardiology', 'Palpitations & Mild Chest Pressure', '2026-08-05 14:20:00', '2026-08-05 14:25:00')`,
      [patientUser.id]
    );

    const session = await dbGet("SELECT id FROM chat_sessions WHERE patient_id = ? ORDER BY id DESC LIMIT 1", [patientUser.id]);
    if (session) {
      await dbRun(
        `INSERT INTO chat_messages (session_id, sender, content)
         VALUES (?, 'user', 'Hello Doctor, I have been feeling occasional quick flutterings in my chest after drinking coffee. Should I be concerned?')`,
        [session.id]
      );

      await dbRun(
        `INSERT INTO chat_messages (session_id, sender, content)
         VALUES (?, 'assistant', 'Hello Sarah! As a Cardiology Specialist, occasional heart palpitations after caffeine intake can be common due to coffee being a stimulant. However, we should monitor if you experience accompanying symptoms such as shortness of breath, dizziness, or sharp chest pain. I recommend reducing your caffeine intake and scheduling a routine ECG checkup with Dr. Marcus Vance.')`,
        [session.id]
      );
    }
  }

  console.log('[HealNova] Initial database seeding completed successfully.');
}

module.exports = {
  db,
  dbRun,
  dbAll,
  dbGet,
  initDatabase
};
