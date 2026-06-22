import { prisma } from './index';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('Seeding database...');

  // Create groups
  const groups = await Promise.all([
    prisma.group.create({ data: { name: '算法', color: '#8b5cf6', sortOrder: 0 } }),
    prisma.group.create({ data: { name: '机械', color: '#f59e0b', sortOrder: 1 } }),
    prisma.group.create({ data: { name: '电控', color: '#06b6d4', sortOrder: 2 } }),
    prisma.group.create({ data: { name: '运营', color: '#ec4899', sortOrder: 3 } }),
  ]);

  // Create admin user
  const hashed = await bcrypt.hash('123456', 10);
  const admin = await prisma.user.create({
    data: {
      studentId: '12510803',
      password: hashed,
      nickname: 'Yang Ximo',
      role: 'ADMIN',
      groupId: groups[0].id,
    },
  });

  console.log(`Created ${groups.length} groups`);
  console.log(`Created admin user: ${admin.nickname} (${admin.studentId})`);

  await prisma.$disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
