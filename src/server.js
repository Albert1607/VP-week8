import 'dotenv/config';
import { createApp } from './app.js';
import { getPrismaClient } from './db/prisma.js';

const PORT = Number(process.env.PORT) || 3000;
const prisma = getPrismaClient();
const app = createApp({ prisma });

const server = app.listen(PORT, () => {
  console.log(`Server Akademik API berjalan di http://localhost:${PORT}`);
});

async function shutdown(signal) {
  console.log(`\nMenerima ${signal}, menutup server...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
