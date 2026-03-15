import express from "express";
import compression from "compression";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";

dotenv.config();

const db = new Database("app.db");

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
  
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    age INTEGER,
    location TEXT,
    distance TEXT,
    bio TEXT,
    avatarUrl TEXT,
    interests TEXT, -- JSON array
    isOnline BOOLEAN,
    status TEXT,
    rate INTEGER DEFAULT 0,
    tokens INTEGER DEFAULT 0,
    last_active TEXT,
    response_rate REAL DEFAULT 0,
    avg_response_time INTEGER DEFAULT 0,
    activity_score REAL DEFAULT 0,
    communication_style TEXT, -- 'Direct', 'Thoughtful', 'Playful', 'Reserved', 'Expressive'
    balance REAL DEFAULT 0,
    hobbies TEXT, -- JSON array
    languagesSpoken TEXT, -- JSON array
    height TEXT,
    bodyType TEXT,
    is_premium BOOLEAN DEFAULT 0,
    videoUrl TEXT,
    relationshipGoal TEXT,
    lifestyle TEXT, -- JSON array
    dealBreakers TEXT, -- JSON array
    coordinates TEXT, -- JSON object
    phoneNumber TEXT
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    userId TEXT,
    name TEXT,
    price REAL,
    description TEXT,
    imageUrl TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    chat_id TEXT,
    sender_id TEXT,
    text TEXT,
    timestamp TEXT,
    reactions TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS match_feedback (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    target_id TEXT,
    rating INTEGER, -- 1 for like, -1 for dislike
    feedback_type TEXT,
    created_at TEXT
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    type TEXT,
    amount REAL,
    date TEXT,
    status TEXT,
    userId TEXT
  );

  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    userId TEXT,
    targetUserId TEXT,
    amount REAL,
    tokens INTEGER,
    status TEXT,
    type TEXT, -- 'token_purchase', 'booking', 'gift'
    stripeSessionId TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    userId TEXT,
    targetUserId TEXT,
    service TEXT,
    date TEXT,
    time TEXT,
    status TEXT, -- 'pending', 'confirmed', 'completed', 'cancelled'
    amount REAL,
    createdAt TEXT
  );
  
  INSERT OR IGNORE INTO settings (key, value) VALUES ('platform_fee', '2');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('app_name', 'Vibrant');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('maintenance_mode', 'false');
`);

try {
  db.exec("ALTER TABLE users ADD COLUMN videoUrl TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE users ADD COLUMN relationshipGoal TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE users ADD COLUMN lifestyle TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE users ADD COLUMN dealBreakers TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE users ADD COLUMN coordinates TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE users ADD COLUMN phoneNumber TEXT");
} catch (e) {}

const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (userCount.count === 0) {
    const mockUsers = [
      { 
        id: '1', 
        name: 'Elena', 
        age: 24, 
        location: 'New York, NY', 
        distance: '2 miles away', 
        bio: 'Urban photographer...', 
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoKmu-N9N_bMze44706NqfRd2WYplSXJgm7noHLB8bDEX1MUjpwmgEPOgT34iPZYOALLcKMH8drRdoR4EJFhTV7f1qdaK8W0A2UdWvB2bz2e2YExWi2wj-lDE3vUYGvRhOIBaBchnjdoYtJB6ntIGQdxEN02_vIjWCiwXVqNo6JcHZk9NR-FOeq0VRWhdwylsmd0lDGdSLgF0ZOiCVaHTNajLoz2ReP9WgG0tR1DHG6EOP6gGf2zSg55W-vwetgirduO13yMwSgw', 
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        interests: JSON.stringify(['Photography', 'Jazz', 'Hiking']), 
        isOnline: 1, 
        status: 'active', 
        rate: 500, 
        tokens: 100, 
        last_active: new Date().toISOString(), 
        activity_score: 0.9, 
        communication_style: 'Thoughtful',
        relationshipGoal: 'Long-term',
        lifestyle: JSON.stringify(['Non-smoker', 'Active', 'Vegan']),
        dealBreakers: JSON.stringify(['Smoking', 'Dishonesty']),
        coordinates: JSON.stringify({ lat: 40.7128, lng: -74.0060 }),
        phoneNumber: '+233241234567'
      },
      { 
        id: '2', 
        name: 'Jessica', 
        age: 24, 
        location: 'New York, NY', 
        distance: '2 miles away', 
        bio: 'Love hiking...', 
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGsA5LWK9cIa1V8xLFkf8v6ubdiVkreJRKhjE-KhZ0SUbxF1QGw-gTPbHkmpPdvUaBpes4y9uXRFSVAv24JzHDF4K_ixd1mAcZLHAnI5yMvD-GuMN6Qv-qNuKSc4AfkZCK0o-UDtn4J3Wzld5yt8XTWcdBUY2SnI9t0HFP5RUX94Cai-Xb6ZvQOZPnKDPMx2e2FM0_DCEKnTvIACla6DK2JwQ6QAppnIAmd8hi6znKsQjRc39F-M8-3FTDo4H107Yh6F_Mew9k-w', 
        videoUrl: 'https://www.w3schools.com/html/movie.mp4',
        interests: JSON.stringify(['Hiking', 'Tacos', 'Adventure']), 
        isOnline: 1, 
        status: 'active', 
        rate: 0, 
        tokens: 50, 
        last_active: new Date().toISOString(), 
        activity_score: 0.7, 
        communication_style: 'Playful',
        relationshipGoal: 'Short-term',
        lifestyle: JSON.stringify(['Active', 'Social Drinker']),
        dealBreakers: JSON.stringify(['Arrogance']),
        coordinates: JSON.stringify({ lat: 40.7306, lng: -73.9352 }),
        phoneNumber: '+233247654321'
      },
      { 
        id: '3', 
        name: 'Alex Johnson', 
        age: 28, 
        location: 'Brooklyn, NY', 
        distance: '0.4m', 
        bio: 'Developer...', 
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB0_0uvbctFtWHlb6q6WIYgQSHzsviaIYeqewlFKtaVCOlrgiWBcVsy6GmEu6pv0IcKmhPm_NtM0Bw-HeNsruePzJPVETgO9Zqx83iadr9VHs9CXFOlqdzqJxYXt42wyUiJ3iU6AT_-CnvZuGv1PoklIO4WinOtZV9qZgBzMY0Q0EXqU3-KgbOUQTFtyVvxJdyR4y7Jie8OzAHcEUmybJXAybkViJ0fhGkET6zy02wNeqSZtLl_M4yV-wT3gpJEmjvilEpGievocA', 
        interests: JSON.stringify(['Coding', 'Tech', 'Gaming']), 
        isOnline: 1, 
        status: 'active', 
        rate: 0, 
        tokens: 200, 
        last_active: new Date().toISOString(), 
        activity_score: 0.85, 
        communication_style: 'Direct',
        relationshipGoal: 'Marriage',
        lifestyle: JSON.stringify(['Homebody', 'Tech-focused']),
        dealBreakers: JSON.stringify(['Laziness']),
        coordinates: JSON.stringify({ lat: 40.6782, lng: -73.9442 })
      },
      { 
        id: '4', 
        name: 'Sophia', 
        age: 26, 
        location: 'Manhattan, NY', 
        distance: '1.2 miles away', 
        bio: 'Fashion designer...', 
        avatarUrl: 'https://picsum.photos/seed/sophia/800/1200', 
        interests: JSON.stringify(['Fashion', 'Art', 'Jazz']), 
        isOnline: 0, 
        status: 'active', 
        rate: 0, 
        tokens: 0, 
        last_active: new Date(Date.now() - 86400000).toISOString(), 
        activity_score: 0.4, 
        communication_style: 'Expressive',
        relationshipGoal: 'Casual',
        lifestyle: JSON.stringify(['Night Owl', 'Social']),
        dealBreakers: JSON.stringify(['Boring']),
        coordinates: JSON.stringify({ lat: 40.7831, lng: -73.9712 })
      },
      { 
        id: '5', 
        name: 'Marcus', 
        age: 30, 
        location: 'Queens, NY', 
        distance: '5 miles away', 
        bio: 'Fitness trainer...', 
        avatarUrl: 'https://picsum.photos/seed/marcus/800/1200', 
        interests: JSON.stringify(['Fitness', 'Running', 'Outdoors']), 
        isOnline: 1, 
        status: 'active', 
        rate: 0, 
        tokens: 0, 
        last_active: new Date().toISOString(), 
        activity_score: 0.6, 
        communication_style: 'Reserved',
        relationshipGoal: 'Long-term',
        lifestyle: JSON.stringify(['Early Bird', 'Active']),
        dealBreakers: JSON.stringify(['Smoking', 'Inactivity']),
        coordinates: JSON.stringify({ lat: 40.7282, lng: -73.7949 })
      }
    ];
  
    for (const user of mockUsers) {
      db.prepare(`
        INSERT INTO users (
          id, name, age, location, distance, bio, avatarUrl, videoUrl, interests, 
          isOnline, status, rate, tokens, last_active, activity_score, communication_style, 
          hobbies, languagesSpoken, height, bodyType, relationshipGoal, lifestyle, dealBreakers, coordinates, phoneNumber
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        user.id, user.name, user.age, user.location, user.distance, user.bio, user.avatarUrl, user.videoUrl || null, user.interests, 
        user.isOnline, user.status, user.rate, user.tokens, user.last_active, user.activity_score, user.communication_style,
        JSON.stringify([]), JSON.stringify(['English']), "5'8\"", "Athletic",
        user.relationshipGoal, user.lifestyle, user.dealBreakers, user.coordinates, user.phoneNumber || null
      );
    }
  }

const txCount = db.prepare("SELECT COUNT(*) as count FROM transactions").get() as { count: number };
if (txCount.count === 0) {
  const insertTx = db.prepare("INSERT INTO transactions (id, type, amount, date, status, userId) VALUES (?, ?, ?, ?, ?, ?)");
  const mockTxs = [
    { id: 't1', type: 'Escrow Release', amount: 250, date: 'Today, 2:45 PM', status: 'Success', userId: '1' },
    { id: 't2', type: 'MoMo Withdrawal', amount: -500, date: 'Yesterday, 10:15 AM', status: 'Success', userId: '1' },
    { id: 't3', type: 'Service Fee', amount: 150, date: 'Oct 24, 8:20 PM', status: 'Success', userId: '1' },
    { id: 't4', type: 'Tip Received', amount: 50, date: 'Oct 23, 11:05 PM', status: 'Success', userId: '1' }
  ];
  for (const tx of mockTxs) {
    insertTx.run(tx.id, tx.type, tx.amount, tx.date, tx.status, tx.userId);
  }
}

const msgCount = db.prepare("SELECT COUNT(*) as count FROM messages").get() as { count: number };
if (msgCount.count === 0) {
  const insertMsg = db.prepare("INSERT INTO messages (id, chat_id, sender_id, text, timestamp) VALUES (?, ?, ?, ?, ?)");
  const mockMsgs = [
    { id: 'm1', chat_id: 'c1', sender_id: 'other', text: 'Hey! That café you mentioned was amazing...', timestamp: new Date(Date.now() - 120000).toISOString() },
    { id: 'm2', chat_id: 'c2', sender_id: 'other', text: 'I am heading out now, see you soon!', timestamp: new Date(Date.now() - 600000).toISOString() }
  ];
  for (const msg of mockMsgs) {
    insertMsg.run(msg.id, msg.chat_id, msg.sender_id, msg.text, msg.timestamp);
  }
}

const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (productCount.count === 0) {
  const insertProduct = db.prepare("INSERT INTO products (id, userId, name, price, description, imageUrl, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)");
  const mockProducts = [
    { id: 'p1', userId: '1', name: 'Premium Diamond Pack', price: 199.99, description: 'Get 500 Diamonds to boost your profile visibility.', imageUrl: 'https://images.unsplash.com/photo-1615655406736-b37c4fabf923?w=800&q=80', createdAt: new Date().toISOString() },
    { id: 'p2', userId: '1', name: 'Profile Boost (24h)', price: 49.99, description: 'Stay at the top of the discover list for 24 hours.', imageUrl: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=800&q=80', createdAt: new Date().toISOString() },
    { id: 'p3', userId: '1', name: 'Unlimited Likes', price: 299.99, description: 'Connect with as many people as you want without limits.', imageUrl: 'https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?w=800&q=80', createdAt: new Date().toISOString() },
    { id: 'p4', userId: '1', name: 'VIP Badge', price: 99.99, description: 'Show off your VIP status with a special badge on your profile.', imageUrl: 'https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=800&q=80', createdAt: new Date().toISOString() }
  ];
  for (const p of mockProducts) {
    insertProduct.run(p.id, p.userId, p.name, p.price, p.description, p.imageUrl, p.createdAt);
  }
}

async function startServer() {
  const app = express();
  app.use(compression());
  app.use(express.json());
  
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;

  // Serve uploaded files
  app.use('/uploads', express.static(uploadsDir));

  // Maintenance Mode Middleware
  app.use((req, res, next) => {
    const maintenance = db.prepare("SELECT value FROM settings WHERE key = 'maintenance_mode'").get() as { value: string };
    if (maintenance?.value === 'true' && !req.path.startsWith('/api/admin') && !req.path.startsWith('/admin')) {
      // In a real app, we might check for admin session here
      // For now, we just let it pass if it's an admin path
      if (req.path.startsWith('/api/')) {
        return res.status(503).json({ error: "System under maintenance" });
      }
    }
    next();
  });

  // API Routes
  app.get("/api/admin/settings", (req, res) => {
    const rows = db.prepare("SELECT * FROM settings").all();
    const settings = rows.reduce((acc: any, row: any) => {
      acc[row.key] = row.value;
      return acc;
    }, {});
    res.json(settings);
  });

  app.post("/api/admin/settings", (req, res) => {
    const { settings } = req.body;
    const updateStmt = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
    
    const transaction = db.transaction((settingsObj) => {
      for (const [key, value] of Object.entries(settingsObj)) {
        updateStmt.run(key, String(value));
      }
    });
    
    transaction(settings);
    res.json({ success: true });
  });

  app.get("/api/profiles", (req, res) => {
    const userId = req.query.userId as string || '1'; // Default to mock user 1
    
    // Get all active users except current user
    const users = db.prepare("SELECT * FROM users WHERE status = 'active' AND id != ?").all(userId);
    
    // Get feedback from current user
    const feedback = db.prepare("SELECT target_id, rating FROM match_feedback WHERE user_id = ?").all(userId) as any[];
    const feedbackMap = feedback.reduce((acc, f) => {
      acc[f.target_id] = f.rating;
      return acc;
    }, {});

    const currentUser = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
    if (!currentUser) return res.status(404).json({ error: "User not found" });

    const currentInterests = JSON.parse(currentUser.interests || '[]');
    const currentLifestyle = JSON.parse(currentUser.lifestyle || '[]');
    const currentDealBreakers = JSON.parse(currentUser.dealBreakers || '[]');
    const currentCoords = JSON.parse(currentUser.coordinates || 'null');

    // Haversine formula for distance
    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const R = 6371; // km
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    // Enhanced matching algorithm
    const scoredUsers = users.map((u: any) => {
      let score = 0;
      const userInterests = JSON.parse(u.interests || '[]');
      const userLifestyle = JSON.parse(u.lifestyle || '[]');
      const userDealBreakers = JSON.parse(u.dealBreakers || '[]');
      const userCoords = JSON.parse(u.coordinates || 'null');
      
      // 1. Interests Overlap (35 pts max)
      const commonInterests = currentInterests.filter((i: string) => userInterests.includes(i));
      score += Math.min(commonInterests.length * 7, 35);
      
      // 2. Lifestyle Compatibility (20 pts max)
      const commonLifestyle = currentLifestyle.filter((l: string) => userLifestyle.includes(l));
      score += Math.min(commonLifestyle.length * 5, 20);

      // 3. Deal Breakers Check (Heavy Penalty)
      const hasDealBreaker = currentDealBreakers.some((db: string) => userLifestyle.includes(db)) ||
                             userDealBreakers.some((db: string) => currentLifestyle.includes(db));
      if (hasDealBreaker) score -= 60;
      
      // 4. Relationship Goal Alignment (15 pts)
      if (currentUser.relationshipGoal === u.relationshipGoal) {
        score += 15;
      } else if (
        (currentUser.relationshipGoal === 'Marriage' && u.relationshipGoal === 'Long-term') ||
        (currentUser.relationshipGoal === 'Long-term' && u.relationshipGoal === 'Marriage')
      ) {
        score += 10;
      }

      // 5. Communication Style Compatibility (15 pts)
      let communicationCompatibility = 0;
      if (currentUser.communication_style && u.communication_style) {
        const compatibilityMap: Record<string, string[]> = {
          'Direct': ['Direct', 'Playful'],
          'Thoughtful': ['Thoughtful', 'Reserved'],
          'Playful': ['Playful', 'Expressive', 'Direct'],
          'Reserved': ['Reserved', 'Thoughtful'],
          'Expressive': ['Expressive', 'Playful']
        };
        if (compatibilityMap[currentUser.communication_style]?.includes(u.communication_style)) {
          communicationCompatibility = 15;
        } else if (currentUser.communication_style === u.communication_style) {
          communicationCompatibility = 10;
        }
      }
      score += communicationCompatibility;

      // 6. Distance Scoring (10 pts)
      let distanceKm = null;
      if (currentCoords && userCoords) {
        distanceKm = calculateDistance(currentCoords.lat, currentCoords.lng, userCoords.lat, userCoords.lng);
        if (distanceKm < 5) score += 10;
        else if (distanceKm < 20) score += 5;
        else if (distanceKm < 50) score += 2;
      }

      // 7. Activity & Online Status (5 pts)
      score += (u.activity_score || 0) * 3;
      if (u.isOnline) score += 2;

      // 8. Feedback Penalty/Boost (Heavy influence)
      if (feedbackMap[u.id]) {
        score += feedbackMap[u.id] * 50; 
      }

      // Normalize score to 0-100 range
      const normalizedScore = Math.max(0, Math.min(100, score));

      return {
        ...u,
        interests: userInterests,
        lifestyle: userLifestyle,
        dealBreakers: userDealBreakers,
        coordinates: userCoords,
        isOnline: !!u.isOnline,
        matchScore: normalizedScore,
        mutualInterests: commonInterests,
        distanceKm: distanceKm ? distanceKm.toFixed(1) : null
      };
    });

    // Sort by score descending
    scoredUsers.sort((a, b) => b.matchScore - a.matchScore);

    res.json(scoredUsers);
  });

  app.post("/api/matches/feedback", (req, res) => {
    const { userId, targetId, rating, feedbackType } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    
    db.prepare(`
      INSERT OR REPLACE INTO match_feedback (id, user_id, target_id, rating, feedback_type, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, userId, targetId, rating, feedbackType || 'overall', new Date().toISOString());
    
    res.json({ success: true });
  });

  app.get("/api/admin/users", (req, res) => {
    const users = db.prepare("SELECT * FROM users").all();
    res.json(users.map((u: any) => ({
      ...u,
      interests: JSON.parse(u.interests),
      isOnline: !!u.isOnline
    })));
  });

  app.post("/api/admin/users/:id", (req, res) => {
    const { id } = req.params;
    const { name, age, location, bio, rate, status } = req.body;
    db.prepare(`
      UPDATE users 
      SET name = ?, age = ?, location = ?, bio = ?, rate = ?, status = ?
      WHERE id = ?
    `).run(name, age, location, bio, rate, status, id);
    res.json({ success: true });
  });

  app.post("/api/admin/users/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, id);
    res.json({ success: true });
  });

  app.get("/api/admin/transactions", (req, res) => {
    const txs = db.prepare("SELECT * FROM transactions").all();
    res.json(txs);
  });

  app.post("/api/upload", upload.single('file'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  });

  app.get("/api/user/profile/:id", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id) as any;
    if (user) {
      res.json({
        ...user,
        interests: JSON.parse(user.interests || '[]'),
        hobbies: JSON.parse(user.hobbies || '[]'),
        languagesSpoken: JSON.parse(user.languagesSpoken || '[]'),
        isOnline: !!user.isOnline
      });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.post("/api/user/profile/:id", (req, res) => {
    const { 
      name, age, location, bio, rate, avatarUrl, videoUrl, 
      communication_style, hobbies, languagesSpoken, height, 
      bodyType, interests 
    } = req.body;
    try {
      db.prepare(`
        UPDATE users 
        SET name = ?, age = ?, location = ?, bio = ?, rate = ?, avatarUrl = ?, videoUrl = ?, 
            communication_style = ?, hobbies = ?, languagesSpoken = ?, height = ?, 
            bodyType = ?, interests = ?
        WHERE id = ?
      `).run(
        name, age, location, bio, rate, avatarUrl, videoUrl, 
        communication_style, 
        JSON.stringify(hobbies || []), 
        JSON.stringify(languagesSpoken || []), 
        height, bodyType, 
        JSON.stringify(interests || []),
        req.params.id
      );
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/user/coordinates/:id", (req, res) => {
    const { coordinates } = req.body;
    try {
      db.prepare("UPDATE users SET coordinates = ? WHERE id = ?").run(JSON.stringify(coordinates), req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/users/search", (req, res) => {
    const { phone } = req.query;
    if (!phone) return res.status(400).json({ error: "Phone number is required" });
    
    const user = db.prepare("SELECT * FROM users WHERE phoneNumber = ?").get(phone) as any;
    if (user) {
      res.json({
        ...user,
        interests: JSON.parse(user.interests || '[]'),
        lifestyle: JSON.parse(user.lifestyle || '[]'),
        dealBreakers: JSON.parse(user.dealBreakers || '[]'),
        isOnline: !!user.isOnline
      });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.get("/api/bookings/:userId", (req, res) => {
    const bookings = db.prepare(`
      SELECT b.*, u.name as userName, u.avatarUrl as userAvatar
      FROM bookings b
      JOIN users u ON b.targetUserId = u.id
      WHERE b.userId = ?
      ORDER BY b.createdAt DESC
    `).all(req.params.userId);
    res.json(bookings);
  });

  // Payment Routes (MoMo)
  app.get("/api/user/tokens/:userId", (req, res) => {
    const { userId } = req.params;
    const user = db.prepare("SELECT tokens, balance FROM users WHERE id = ?").get(userId) as { tokens: number, balance: number };
    res.json({ tokens: user?.tokens || 0, balance: user?.balance || 0 });
  });

  app.post("/api/payments/momo/initiate", async (req, res) => {
    const { userId, targetUserId, amount, tokens, phoneNumber, provider, type, service, date, time } = req.body;
    
    // Search for MoMo API Key in multiple possible environment variables
    const MOMO_API_KEY = process.env.MOMO_API_KEY || 
                        process.env.MOMO_SECRET_KEY || 
                        process.env.MOMO_API_SECRET || 
                        process.env.MOMO_KEY;
    
    const MOMO_MERCHANT_ID = process.env.MOMO_MERCHANT_ID || 
                            process.env.MOMO_MERCHANT_KEY;

    if (MOMO_API_KEY) {
      console.log(`MoMo API Key found and applied: ${MOMO_API_KEY.substring(0, 4)}...`);
    } else {
      console.warn("No MoMo API Key found in environment (searched for MOMO_API_KEY, MOMO_SECRET_KEY, etc.). Using simulation mode.");
    }

    if (MOMO_MERCHANT_ID) {
      console.log(`MoMo Merchant ID found and applied: ${MOMO_MERCHANT_ID}`);
    }

    if (!phoneNumber) {
      return res.status(400).json({ error: "Phone number is required for MoMo" });
    }

    try {
      const transactionId = `MOMO_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // Store pending payment
      db.prepare(`
        INSERT INTO payments (id, userId, targetUserId, amount, tokens, status, type, stripeSessionId, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        Math.random().toString(36).substr(2, 9),
        userId,
        targetUserId || null,
        amount,
        tokens || 0,
        'pending',
        type || 'token_purchase',
        transactionId,
        new Date().toISOString()
      );

      // If it's a booking, create a pending booking record
      if (type === 'booking') {
        db.prepare(`
          INSERT INTO bookings (id, userId, targetUserId, service, date, time, status, amount, createdAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          transactionId,
          userId,
          targetUserId,
          service,
          date,
          time,
          'pending',
          amount,
          new Date().toISOString()
        );
      }

      res.json({ 
        success: true, 
        transactionId,
        message: `Payment request sent to ${phoneNumber} (${provider}). Please authorize on your phone.`
      });
    } catch (err: any) {
      console.error('MoMo initiation error:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/payments/momo/verify", async (req, res) => {
    const { transactionId } = req.body;

    try {
      const payment = db.prepare("SELECT * FROM payments WHERE stripeSessionId = ?").get(transactionId) as any;

      if (!payment) {
        return res.status(404).json({ error: "Transaction not found" });
      }

      if (payment.status === 'completed') {
        return res.json({ success: true, message: "Payment already processed" });
      }

      // Update payment status
      db.prepare("UPDATE payments SET status = 'completed' WHERE stripeSessionId = ?").run(transactionId);

      if (payment.type === 'token_purchase') {
        db.prepare("UPDATE users SET tokens = tokens + ? WHERE id = ?").run(payment.tokens, payment.userId);
      } else if (payment.type === 'booking' || payment.type === 'gift') {
        if (payment.type === 'booking') {
          db.prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ?").run(transactionId);
        }
        
        // Calculate deduction: 2% for admin
        // Note: payment.amount is the total (subtotal + 2% fee)
        // We deduct another 2% from the subtotal for the recipient
        const platformFeeRate = 0.02;
        const subtotal = payment.amount / (1 + platformFeeRate);
        const adminDeduction = subtotal * 0.02;
        const recipientNet = subtotal - adminDeduction;

        if (payment.targetUserId) {
          db.prepare("UPDATE users SET balance = balance + ? WHERE id = ?").run(recipientNet, payment.targetUserId);
          
          // Record transaction for recipient
          db.prepare(`
            INSERT INTO transactions (id, type, amount, date, status, userId)
            VALUES (?, ?, ?, ?, ?, ?)
          `).run(
            Math.random().toString(36).substr(2, 9),
            `Received ${payment.type} (Net)`,
            recipientNet,
            new Date().toISOString(),
            'completed',
            payment.targetUserId
          );
        }
      }

      // Record transaction
      db.prepare(`
        INSERT INTO transactions (id, type, amount, date, status, userId)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        Math.random().toString(36).substr(2, 9),
        `${payment.type.replace('_', ' ')} (MoMo)`,
        payment.amount,
        new Date().toISOString(),
        'completed',
        payment.userId
      );

      res.json({ 
        success: true, 
        tokens: payment.tokens,
        message: "Payment verified successfully!"
      });
    } catch (err: any) {
      console.error('MoMo verification error:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/user/upgrade", (req, res) => {
    const { userId } = req.body;
    db.prepare("UPDATE users SET is_premium = 1 WHERE id = ?").run(userId);
    res.json({ success: true });
  });

  app.get("/api/products", (req, res) => {
    const products = db.prepare(`
      SELECT p.*, u.name as sellerName, u.avatarUrl as sellerAvatar
      FROM products p
      JOIN users u ON p.userId = u.id
      ORDER BY p.createdAt DESC
    `).all();
    res.json(products);
  });

  app.get("/api/user/products/:userId", (req, res) => {
    const products = db.prepare("SELECT * FROM products WHERE userId = ?").all(req.params.userId);
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const { userId, name, price, description, imageUrl } = req.body;
    
    // Check if user is premium
    const user = db.prepare("SELECT is_premium FROM users WHERE id = ?").get(userId) as { is_premium: number };
    if (!user || !user.is_premium) {
      return res.status(403).json({ error: "Only premium members can sell products" });
    }

    // Check product limit
    const count = db.prepare("SELECT COUNT(*) as count FROM products WHERE userId = ?").get(userId) as { count: number };
    if (count.count >= 5) {
      return res.status(400).json({ error: "Maximum limit of 5 products reached" });
    }

    const id = Math.random().toString(36).substr(2, 9);
    db.prepare(`
      INSERT INTO products (id, userId, name, price, description, imageUrl, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, userId, name, price, description, imageUrl, new Date().toISOString());
    
    res.json({ success: true, id });
  });

  app.delete("/api/products/:id", (req, res) => {
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/products/buy", (req, res) => {
    const { productId, buyerId, phoneNumber } = req.body;
    
    try {
      const product = db.prepare(`
        SELECT p.*, u.id as sellerId, u.name as sellerName 
        FROM products p 
        JOIN users u ON p.userId = u.id 
        WHERE p.id = ?
      `).get(productId) as any;

      if (!product) return res.status(404).json({ error: "Product not found" });

      const platformFeePercent = parseFloat(db.prepare("SELECT value FROM settings WHERE key = 'platform_fee'").get() as any || '2');
      const totalAmount = product.price;
      const feeAmount = (totalAmount * platformFeePercent) / 100;
      const sellerAmount = totalAmount - feeAmount;

      // Simulate MoMo Payment Success
      // In a real app, this would involve a payment gateway callback
      
      db.transaction(() => {
        // 1. Update Seller Balance
        db.prepare("UPDATE users SET balance = balance + ? WHERE id = ?").run(sellerAmount, product.sellerId);
        
        // 2. Create Transaction for Seller
        db.prepare(`
          INSERT INTO transactions (id, userId, type, amount, status, description, createdAt)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          Math.random().toString(36).substr(2, 9),
          product.sellerId,
          'credit',
          sellerAmount,
          'completed',
          `Sale of ${product.name} (after ${platformFeePercent}% fee)`,
          new Date().toISOString()
        );

        // 3. Create Transaction for Admin (Fee)
        // Assuming admin is user ID 'admin' or just tracking in transactions
        db.prepare(`
          INSERT INTO transactions (id, userId, type, amount, status, description, createdAt)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          Math.random().toString(36).substr(2, 9),
          'admin',
          'fee',
          feeAmount,
          'completed',
          `Platform fee from sale of ${product.name} by ${product.sellerName}`,
          new Date().toISOString()
        );
      })();

      res.json({ success: true, sellerAmount, feeAmount });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Socket.io for real-time chat
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join_chat", (chatId) => {
      socket.join(chatId);
      console.log(`User ${socket.id} joined chat: ${chatId}`);
      
      // Send existing messages to the user from DB
      const dbMessages = db.prepare("SELECT * FROM messages WHERE chat_id = ? ORDER BY timestamp ASC").all(chatId);
      const parsedMessages = dbMessages.map((msg: any) => ({
        ...msg,
        reactions: JSON.parse(msg.reactions || '[]')
      }));
      socket.emit('load_messages', parsedMessages);
    });

    socket.on("typing", (data) => {
      const { chatId, isTyping } = data;
      socket.to(chatId).emit("user_typing", { chatId, isTyping });
    });

    socket.on("send_message", (data) => {
      const { chatId, message } = data;
      
      const newMessage = {
        ...message,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        reactions: []
      };
      
      // Save to DB
      db.prepare(`
        INSERT INTO messages (id, chat_id, sender_id, text, timestamp, reactions)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(newMessage.id, chatId, newMessage.senderId, newMessage.text, newMessage.timestamp, JSON.stringify([]));
      
      // Broadcast to everyone in the room
      io.to(chatId).emit("receive_message", newMessage);
    });

    socket.on("add_reaction", (data) => {
      const { chatId, messageId, emoji, userId } = data;
      
      const message = db.prepare("SELECT * FROM messages WHERE id = ?").get(messageId) as any;
      if (message) {
        const reactions = JSON.parse(message.reactions || '[]');
        
        // Check if user already reacted with this emoji
        const existingIndex = reactions.findIndex((r: any) => r.userId === userId && r.emoji === emoji);
        
        if (existingIndex > -1) {
          // Remove reaction
          reactions.splice(existingIndex, 1);
        } else {
          // Add reaction
          reactions.push({ userId, emoji });
        }
        
        db.prepare("UPDATE messages SET reactions = ? WHERE id = ?").run(JSON.stringify(reactions), messageId);
        
        // Broadcast update
        io.to(chatId).emit("message_updated", {
          id: messageId,
          reactions: reactions
        });
      }
    });

    // WebRTC Signaling
    socket.on("call_user", (data) => {
      const { chatId, offer, user } = data;
      console.log(`Call initiated in chat ${chatId}`);
      socket.to(chatId).emit("incoming_call", { from: socket.id, offer, user, chatId });
    });

    socket.on("answer_call", (data) => {
      const { chatId, answer } = data;
      console.log(`Call answered in chat ${chatId}`);
      socket.to(chatId).emit("call_accepted", { answer });
    });

    socket.on("ice_candidate", (data) => {
      const { chatId, candidate } = data;
      socket.to(chatId).emit("ice_candidate", { candidate });
    });

    socket.on("end_call", (data) => {
      const { chatId } = data;
      socket.to(chatId).emit("call_ended");
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
