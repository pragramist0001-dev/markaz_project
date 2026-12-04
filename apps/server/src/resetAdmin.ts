import dotenv from 'dotenv';
import path from 'path';
import bcrypt from 'bcrypt';
import prisma from './db';

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  const username = (process.argv[2] || process.env.ADMIN_INIT_USERNAME || 'admin').trim();
  const password = process.argv[3] || process.env.ADMIN_INIT_PASSWORD || 'admin123';

  if (password.length < 4) {
    throw new Error('Password must be at least 4 characters');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = await prisma.admin.upsert({
    where: { username },
    update: { password: hashedPassword },
    create: { username, password: hashedPassword },
  });

  console.log(`Admin credentials updated successfully for username="${admin.username}" (id=${admin.id})`);
}

main()
  .catch((err) => {
    console.error('Failed to reset admin credentials:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
