import { PrismaClient, Role, Status } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Sembrando datos ficticios de laboratorio (v2-secure)...');
  console.log('✅ Usando Argon2id para hashing de contraseñas (corrección de LAB-VULN-01)');

  // Limpiar datos existentes
  await prisma.evidence.deleteMany();
  await prisma.user.deleteMany();

  // Crear usuarios ficticios con Argon2id
  const student1 = await prisma.user.create({
    data: {
      email: 'student1@example.test',
      // Argon2id con opciones apropiadas para laboratorio
      password: await argon2.hash('Student1Lab!', {
        type: argon2.argon2id,
        memoryCost: 65536,  // 64 MB
        timeCost: 3,
        parallelism: 4,
      }),
      role: Role.student,
    },
  });

  const student2 = await prisma.user.create({
    data: {
      email: 'student2@example.test',
      password: await argon2.hash('Student2Lab!', {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 4,
      }),
      role: Role.student,
    },
  });

  await prisma.user.create({
    data: {
      email: 'admin@example.test',
      password: await argon2.hash('AdminLab!2024', {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 4,
      }),
      role: Role.admin,
    },
  });

  // Evidencias equivalentes a v1 para comparación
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

  console.log('✅ Datos sembrados exitosamente (v2-secure)');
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
