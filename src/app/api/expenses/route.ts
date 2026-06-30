import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { apiHandler } from '@/lib/api-utils';
import { createExpenseSchema } from '@/lib/validations';

export const GET = apiHandler(async (req: Request) => {
  const url = new URL(req.url);
  const category = url.searchParams.get('category');
  
  const where: any = {};
  if (category) where.category = category;

  const data = await prisma.expense.findMany({ 
    where, 
    orderBy: { date: 'desc' }
  });

  return NextResponse.json({ data });
});

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const validData = createExpenseSchema.parse(body);

  const newExpense = await prisma.expense.create({
    data: {
      category: validData.category,
      amount: validData.amount,
      currency: validData.currency,
      date: validData.date ? new Date(validData.date) : new Date(),
      description: validData.description,
      note: validData.note
    }
  });

  return NextResponse.json(newExpense, { status: 201 });
});
