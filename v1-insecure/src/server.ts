import app from './app';
import { config } from './config';
import { prisma } from './db';

async function main() {
  try {
    await prisma.$connect();
    console.log('✅ Conectado a la base de datos');

    app.listen(config.port, '0.0.0.0', () => {
      console.log('');
      console.log('⚠️  ═══════════════════════════════════════════════════════════════');
      console.log('⚠️   VERSIÓN INSEGURA — Solo uso académico local (127.0.0.1)');
      console.log('⚠️   Esta versión contiene vulnerabilidades deliberadas con fines');
      console.log('⚠️   educativos. NO desplegar en Internet ni en producción.');
      console.log('⚠️  ═══════════════════════════════════════════════════════════════');
      console.log('');
      console.log(`🚀 Servidor corriendo en http://127.0.0.1:${config.port}`);
      console.log(`🌍 NODE_ENV: ${config.nodeEnv}`);
    });
  } catch (err) {
    console.error('Error al iniciar:', err);
    process.exit(1);
  }
}

main();
