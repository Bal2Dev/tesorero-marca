import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function logAudit(userId: string | null, action: string, entity: string, entityId: string, details?: any) {
  try {
    await prisma.auditLog.create({
      data: {
        userId, // En un middleware real, esto vendría del token JWT
        action,
        entity,
        entityId,
        details: details ? JSON.stringify(details) : null
      }
    });
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
}

// Wrapper para manejar errores (similar a un middleware global de Express)
export function apiHandler(handler: Function) {
  return async (req: Request, ...args: any[]) => {
    try {
      return await handler(req, ...args);
    } catch (err: any) {
      console.error(err);

      if (err.name === 'ZodError') {
        return NextResponse.json({ error: 'Validación fallida', details: err.errors }, { status: 400 });
      }

      return NextResponse.json({ error: 'Error interno del servidor', message: err.message }, { status: 500 });
    }
  };
}
