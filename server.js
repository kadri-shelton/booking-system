import "dotenv/config";
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import { neon } from "@neondatabase/serverless";
import { Resend } from "resend";

const app = express();
const sql = neon(process.env.VITE_NEON_DATABASE_URL);
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-this";
const resend = new Resend(process.env.RESEND_API_KEY);

app.use(cors());
app.use(express.json());

// ── Register ──────────────────────────────────────────────
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });
    if (password.length < 6)
      return res.status(400).json({ error: "Password must be at least 6 characters" });

    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`;
    if (existing.length > 0)
      return res.status(400).json({ error: "Email already registered" });

    const password_hash = await bcrypt.hash(password, 10);
    const [user] = await sql`
      INSERT INTO users (email, password_hash)
      VALUES (${email}, ${password_hash})
      RETURNING id, email, role, salon_name
    `;

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({ token, user });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Login ─────────────────────────────────────────────────
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });

    const [user] = await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`;
    if (!user)
      return res.status(401).json({ error: "Invalid email or password" });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid)
      return res.status(401).json({ error: "Invalid email or password" });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, salon_name: user.salon_name },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Me ────────────────────────────────────────────────────
app.get("/api/auth/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token" });

    const decoded = jwt.verify(token, JWT_SECRET);
    const [user] = await sql`
      SELECT id, email, role, salon_name FROM users WHERE id = ${decoded.userId}
    `;
    if (!user) return res.status(401).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

// ── Setup salon name ──────────────────────────────────────
app.post("/api/auth/setup", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token" });

    const decoded = jwt.verify(token, JWT_SECRET);
    const { salonName } = req.body;
    if (!salonName?.trim())
      return res.status(400).json({ error: "Salon name required" });

    await sql`UPDATE users SET salon_name = ${salonName} WHERE id = ${decoded.userId}`;
    res.json({ success: true });
  } catch (err) {
    console.error("Setup error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Email reminder template ───────────────────────────────
function reminderEmail({ clientName, salonName, serviceName, staffName, date, time, hoursUntil }) {
  const isTomorrow = hoursUntil === 24;
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Georgia, serif; background: #F0EBE1; padding: 40px 16px; }
    .wrapper { max-width: 540px; margin: 0 auto; }
    .card { background: #FAF7F2; border-radius: 12px; overflow: hidden; box-shadow: 0 20px 60px rgba(20,16,12,0.12); border: 1px solid #E2D9CC; }
    .header { background: #14100C; padding: 36px 40px; }
    .header-label { font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; color: rgba(188,152,98,0.7); margin-bottom: 6px; }
    .header-salon { font-size: 28px; font-weight: 600; color: #FAF7F2; letter-spacing: -0.02em; line-height: 1; }
    .divider { height: 1px; background: linear-gradient(90deg, transparent, rgba(188,152,98,0.6), transparent); }
    .banner { background: #2A1506; padding: 22px 40px; display: flex; align-items: center; gap: 14px; }
    .banner-icon { font-size: 22px; }
    .banner-label { font-size: 12px; color: rgba(250,247,242,0.6); margin-bottom: 4px; }
    .banner-time { font-size: 20px; font-weight: 600; color: #BC9862; }
    .body { padding: 36px 40px; }
    .greeting { font-size: 14px; color: #6B5E50; margin-bottom: 28px; line-height: 1.6; }
    .details { background: #F2EDE4; border-radius: 8px; border: 1px solid #E2D9CC; overflow: hidden; margin-bottom: 28px; }
    .row { padding: 14px 20px; display: flex; gap: 16px; border-bottom: 1px solid #E2D9CC; }
    .row:last-child { border-bottom: none; }
    .row-icon { font-size: 16px; width: 20px; text-align: center; flex-shrink: 0; margin-top: 2px; }
    .row-label { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: #9A8C7E; margin-bottom: 3px; }
    .row-value { font-size: 15px; color: #1C160F; font-weight: 500; }
    .note { font-size: 13px; color: #8A7D6E; line-height: 1.6; }
    .footer { padding: 20px 40px; border-top: 1px solid #E2D9CC; display: flex; justify-content: space-between; align-items: center; }
    .footer-salon { font-size: 14px; color: #BC9862; font-weight: 500; }
    .footer-note { font-size: 11px; color: #B0A090; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <div class="header-label">Appointment Reminder</div>
        <div class="header-salon">${salonName}</div>
      </div>
      <div class="divider"></div>
      <div class="banner">
        <div class="banner-icon">⏰</div>
        <div>
          <div class="banner-label">Your appointment is</div>
          <div class="banner-time">${isTomorrow ? "Tomorrow" : "In 2 hours"}</div>
        </div>
      </div>
      <div class="body">
        <p class="greeting">
          Dear <strong>${clientName}</strong>,<br><br>
          We look forward to welcoming you ${isTomorrow ? "tomorrow" : "shortly"}.
          Here are your appointment details:
        </p>
        <div class="details">
          <div class="row">
            <div class="row-icon">✂️</div>
            <div>
              <div class="row-label">Service</div>
              <div class="row-value">${serviceName}</div>
            </div>
          </div>
          <div class="row">
            <div class="row-icon">👤</div>
            <div>
              <div class="row-label">With</div>
              <div class="row-value">${staffName}</div>
            </div>
          </div>
          <div class="row">
            <div class="row-icon">📅</div>
            <div>
              <div class="row-label">Date</div>
              <div class="row-value">${date}</div>
            </div>
          </div>
          <div class="row">
            <div class="row-icon">🕐</div>
            <div>
              <div class="row-label">Time</div>
              <div class="row-value">${time}</div>
            </div>
          </div>
        </div>
        <p class="note">
          If you need to reschedule or have any questions, please contact us as soon as possible.
          We kindly ask for at least 24 hours notice for cancellations.
        </p>
      </div>
      <div class="footer">
        <div class="footer-salon">${salonName}</div>
        <div class="footer-note">Automated reminder</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// ── Reminder checker ──────────────────────────────────────
async function checkAndSendReminders() {
  try {
    const now = new Date();
    console.log(`🔍 Checking reminders at ${now.toLocaleTimeString()}`);

    const appointments = await sql`
      SELECT
        a.*,
        c.email AS client_email,
        u.salon_name
      FROM appointments a
      LEFT JOIN clients c ON c.id = a.client_id
      LEFT JOIN users u ON u.id = (SELECT id FROM users LIMIT 1)
      WHERE a.status IN ('Scheduled', 'Confirmed')
        AND c.email IS NOT NULL
        AND c.email != ''
        AND a.date >= CURRENT_DATE
    `;

    for (const appt of appointments) {
      if (!appt.client_email) continue;

      const apptDateTime = new Date(`${appt.date}T${appt.time}:00`);
      const diffHours = (apptDateTime - now) / (1000 * 60 * 60);
      const salonName = appt.salon_name || "Your Salon";

      if (diffHours >= 23 && diffHours <= 25 && !appt.reminder_24h_sent) {
        await resend.emails.send({
          from: "onboarding@resend.dev",
          to: appt.client_email,
          subject: `Your appointment tomorrow at ${appt.time} — ${salonName}`,
          html: reminderEmail({ clientName: appt.client_name, salonName, serviceName: appt.service_name, staffName: appt.staff_name, date: appt.date, time: appt.time, hoursUntil: 24 }),
        });
        await sql`UPDATE appointments SET reminder_24h_sent = TRUE WHERE id = ${appt.id}`;
        console.log(`✅ 24h reminder → ${appt.client_email} (${appt.client_name})`);
      }

      if (diffHours >= 1.5 && diffHours <= 2.5 && !appt.reminder_2h_sent) {
        await resend.emails.send({
          from: "onboarding@resend.dev",
          to: appt.client_email,
          subject: `Your appointment in 2 hours at ${appt.time} — ${salonName}`,
          html: reminderEmail({ clientName: appt.client_name, salonName, serviceName: appt.service_name, staffName: appt.staff_name, date: appt.date, time: appt.time, hoursUntil: 2 }),
        });
        await sql`UPDATE appointments SET reminder_2h_sent = TRUE WHERE id = ${appt.id}`;
        console.log(`✅ 2h reminder → ${appt.client_email} (${appt.client_name})`);
      }
    }
  } catch (err) {
    console.error("❌ Reminder check failed:", err.message);
  }
}

setInterval(checkAndSendReminders, 60 * 60 * 1000);
setTimeout(checkAndSendReminders, 10_000);

// ── Start ─────────────────────────────────────────────────
app.listen(3001, () => {
  console.log("🚀 Auth server running on port 3001");
  console.log("📧 Reminder system active — checking every hour");
});