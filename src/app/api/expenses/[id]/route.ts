import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { apiHandler } from '@/lib/api-utils';
import { createExpenseSchema } from '@/lib/validations';

export const PUT = apiHandler(async (req: Request, context: any) => {
  const params = await context.params;
  const id = params.id;
  const body = await req.json();
  const validData = createExpenseSchema.partial().parse(body);

  const updatedExpense = await prisma.expense.update({
    where: { id },
    data: {
      ...validData,
      date: validData.date ? new Date(validData.date) : undefined
    }
  });

  return NextResponse.json(updatedExpense);
});

export const DELETE = apiHandler(async (req: Request, context: any) => {
  const params = await context.params;
  const id = params.id;

  await prisma.expense.delete({
    where: { id }
  });

  return NextResponse.json({ message: 'Gasto eliminado correctamente' });
});
