import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storePath = path.resolve(__dirname, '../database/contentStore.json');

const email = process.argv[2] || process.env.INITIAL_ADMIN_EMAIL || 'admin@beejtobaazar.com';
const password = process.argv[3] || process.env.INITIAL_ADMIN_PASSWORD || 'BeejAdmin@2026#Secure';

if (!password || password.length < 8) {
  console.error('Error: Password must be at least 8 characters long.');
  process.exit(1);
}

let store = { admins: [], posts: [], videos: [], fertilizers: [], auditLogs: [] };
if (fs.existsSync(storePath)) {
  try {
    store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  } catch (err) {
    console.error('Failed to parse existing store:', err.message);
  }
}

const salt = bcrypt.genSaltSync(10);
const passwordHash = bcrypt.hashSync(password, salt);

const cleanEmail = email.toLowerCase().trim();
const existingIndex = store.admins.findIndex(a => a.email.toLowerCase() === cleanEmail);

if (existingIndex !== -1) {
  store.admins[existingIndex].passwordHash = passwordHash;
  store.admins[existingIndex].updatedAt = new Date().toISOString();
  console.log(`Updated existing administrator password for: ${cleanEmail}`);
} else {
  const newAdmin = {
    id: `admin-${Date.now()}`,
    name: 'Administrator',
    email: cleanEmail,
    passwordHash,
    role: 'admin',
    createdAt: new Date().toISOString(),
    lastLogin: null
  };
  store.admins.push(newAdmin);
  console.log(`Created new administrator account: ${cleanEmail}`);
}

store.auditLogs.unshift({
  id: `audit-${Date.now()}`,
  action: 'ADMIN_SETUP_CLI',
  entity: 'ADMIN',
  entityId: cleanEmail,
  adminEmail: 'cli_setup',
  timestamp: new Date().toISOString(),
  details: `Administrator account configured via CLI script.`
});

fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
console.log('Admin account successfully secured and saved to content store.');

