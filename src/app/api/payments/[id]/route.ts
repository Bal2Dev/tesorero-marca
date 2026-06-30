import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { apiHandler } from '@/lib/api-utils';

export const PUT = apiHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const params = await context.params;
  const body = await req.json();
  
  // Basic validation for existing duplicates (excluding this payment itself)
  const existing = await prisma.payment.findFirst({
    where: {
      memberId: body.memberId,
      year: parseInt(body.year, 10),
      month: parseInt(body.month, 10),
      id: { not: params.id }
    }
  });

  if (existing) {
    return NextResponse.json({ message: 'Este miembro ya tiene un pago registrado para ese periodo.' }, { status: 400 });
  }

  const updated = await prisma.payment.update({
    where: { id: params.id },
    data: {
      memberId: body.memberId,
      amount: parseFloat(body.amount),
      currency: body.currency || 'ARS',
      year: parseInt(body.year, 10),
      month: parseInt(body.month, 10),
      payDate: new Date(body.payDate),
      method: body.method || 'CASH'
    }
  });

  return NextResponse.json(updated);
});

export const DELETE = apiHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const params = await context.params;
  
  await prisma.payment.delete({
    where: { id: params.id }
  });

  return NextResponse.json({ success: true });
});

