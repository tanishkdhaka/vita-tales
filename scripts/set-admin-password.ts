import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { sqlite } from '../src/lib/db';
import { runMigrations } from '../src/lib/db/migrate';

if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env.production');
  } catch {
    try {
      process.loadEnvFile('.env.local');
    } catch {
      try {
        process.loadEnvFile('.env');
      } catch {
        // ignore
      }
    }
  }
}

function main() {
  runMigrations();

  const username = (process.argv[2] || process.env.ADMIN_USERNAME || 'admin').trim();
  const newPassword = (process.argv[3] || process.env.ADMIN_PASSWORD || '').trim();

  if (!newPassword || newPassword.length < 10) {
    console.error('Usage: npx tsx scripts/set-admin-password.ts <username> <new_password_min_10_chars>');
    console.error('Or set ADMIN_USERNAME and ADMIN_PASSWORD (min 10 chars) in .env.production');
    process.exit(1);
  }

  if (newPassword === 'changeme123') {
    console.error('Error: Refusing to set insecure default password "changeme123".');
    process.exit(1);
  }

  const passwordHash = bcrypt.hashSync(newPassword, 12);
  const existing = sqlite
    .prepare('SELECT id FROM admin_users WHERE username = ?')
    .get(username) as { id: string } | undefined;

  if (existing) {
    sqlite
      .prepare('UPDATE admin_users SET passwordHash = ? WHERE id = ?')
      .run(passwordHash, existing.id);
    sqlite.prepare('DELETE FROM sessions WHERE userId = ?').run(existing.id);
    console.log(`[security] Updated password for '${username}' and revoked all existing sessions.`);
  } else {
    sqlite
      .prepare('INSERT INTO admin_users (id, username, passwordHash, createdAt) VALUES (?, ?, ?, ?)')
      .run(uuidv4(), username, passwordHash, new Date().toISOString());
    console.log(`[security] Created admin user '${username}'.`);
  }
}

main();
