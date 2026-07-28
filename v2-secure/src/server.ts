import app from './app';
import { config } from './config';
import { prisma } from './db';
import { logger } from './logger';

async function main() {
  try {
    await prisma.$connect();
    logger.info('Connected to database');

    app.listen(config.port, '0.0.0.0', () => {
      logger.info(
        { port: config.port, env: config.nodeEnv },
        '✅ EvidenciaSegura v2-secure started'
      );
      console.log(`\n✅ Servidor v2-secure corriendo en http://127.0.0.1:${config.port}\n`);
    });
  } catch (err) {
    logger.error(err, 'Failed to start server');
    process.exit(1);
  }
}

main();
