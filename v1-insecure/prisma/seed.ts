import { PrismaClient, Role, Status } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

// LAB-VULN-01: MD5 sin salt — debilidad intencional para demostración
function md5Hash(password: string): string {
  return crypto.createHash('md5').update(password).digest('hex');
}

async function main() {
  console.log('🌱 Sembrando datos ficticios de laboratorio (v1-insecure)...');
  console.log('⚠️  LAB-VULN-01: Contraseñas almacenadas con MD5 — solo para demostración académica');

  // Limpiar datos existentes
  await prisma.evidence.deleteMany();
  await prisma.user.deleteMany();

  // Crear usuarios ficticios
  const student1 = await prisma.user.create({
    data: {
      email: 'student1@example.test',
      // LAB-VULN-01: MD5('Student1Lab!') = hash débil sin salt
      password: md5Hash('Student1Lab!'),
      role: Role.student,
    },
  });

  const student2 = await prisma.user.create({
    data: {
      email: 'student2@example.test',
      password: md5Hash('Student2Lab!'),
      role: Role.student,
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.test',
      password: md5Hash('AdminLab!2024'),
      role: Role.admin,
    },
  });

  // Evidencias de student1
  await prisma.evidence.createMany({
    data: [
      {
        title: 'Análisis de vulnerabilidades OWASP',
        description: 'Evidencia del análisis de las top 10 vulnerabilidades según OWASP Top 10:2025.',
        course: 'Seguridad Informática',
        status: Status.submitted,
        ownerId: student1.id,
      },
      {
        title: 'Reporte de pentesting básico',
        description: 'Documentación del proceso de pruebas de penetración en entorno de laboratorio.',
        course: 'Seguridad Informática',
        status: Status.draft,
        ownerId: student1.id,
      },
    ],
  });

  // Evidencias de student2
  await prisma.evidence.createMany({
    data: [
      {
        title: 'Implementación de controles de acceso',
        description: 'Trabajo sobre la implementación de RBAC en aplicaciones web modernas.',
        course: 'Arquitectura de Software',
        status: Status.submitted,
        ownerId: student2.id,
      },
      {
        title: 'Análisis de logs de seguridad',
        description: 'Investigación sobre análisis de logs con ELK Stack para detección de incidentes.',
        course: 'Seguridad Informática',
        status: Status.draft,
        ownerId: student2.id,
      },
    ],
  });

  console.log('✅ Datos sembrados exitosamente');
  console.log('');
  console.log('📋 Usuarios de laboratorio (SOLO USO LOCAL):');
  console.log('  student1@example.test / Student1Lab!');
  console.log('  student2@example.test / Student2Lab!');
  console.log('  admin@example.test    / AdminLab!2024');
}

main()
  .catch((e) => {
    console.error('Error al sembrar:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
