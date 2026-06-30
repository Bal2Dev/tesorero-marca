import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { apiHandler } from '@/lib/api-utils';
import { createPaymentSchema } from '@/lib/validations';

export const GET = apiHandler(async (req: Request) => {
  const url = new URL(req.url);
  const memberId = url.searchParams.get('memberId');
  const yearStr = url.searchParams.get('year');
  const monthStr = url.searchParams.get('month');
  const pageStr = url.searchParams.get('page');
  const limitStr = url.searchParams.get('limit');

  const page = pageStr ? parseInt(pageStr, 10) : 1;
  const limit = limitStr ? parseInt(limitStr, 10) : 1000;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (memberId) where.memberId = memberId;
  if (yearStr) where.year = parseInt(yearStr, 10);
  if (monthStr) where.month = parseInt(monthStr, 10);

  const [data, total] = await Promise.all([
    prisma.payment.findMany({ 
      where, 
      include: { member: true },
      orderBy: { payDate: 'desc' },
      skip,
      take: limit
    }),
    prisma.payment.count({ where })
  ]);

  return NextResponse.json({ data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } });
});

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const validData = createPaymentSchema.parse(body);
  
  const monthsToProcess = validData.isAnnual
    ? [0]
    : validData.months && validData.months.length > 0
      ? validData.months
      : validData.month ? [validData.month] : [];

  if (monthsToProcess.length === 0) {
    return NextResponse.json({ message: 'Debe especificar al menos un mes o seleccionar pago anual.' }, { status: 400 });
  }

  const amountPerPayment = validData.amount / monthsToProcess.length;

  // Solo verificar duplicados si hay un miembro específico
  if (validData.memberId) {
    const orConditions: any[] = [{ month: 0 }];
    if (!validData.isAnnual) {
      orConditions.push(...monthsToProcess.map((month) => ({ month })));
    }

    const existing = await prisma.payment.findFirst({
      where: {
        memberId: validData.memberId,
        year: validData.year,
        OR: orConditions
      }
    });

    if (existing) {
      return NextResponse.json({ message: 'Este miembro ya tiene un pago registrado para uno o más de esos periodos o un pago anual en ese año.' }, { status: 400 });
    }
  }

  const dataToInsert = monthsToProcess.map(m => ({
    memberId: validData.memberId || null,
    amount: amountPerPayment,
    currency: validData.currency,
    year: validData.year,
    month: m,
    payDate: validData.payDate ? new Date(validData.payDate) : new Date(),
    method: validData.method,
    description: validData.description
  }));

  const created = await prisma.payment.createMany({
    data: dataToInsert
  });

  return NextResponse.json({ count: created.count, message: 'Pago(s) registrado(s) con éxito' }, { status: 201 });
});
