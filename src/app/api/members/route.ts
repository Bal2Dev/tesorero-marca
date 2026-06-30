import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { createMemberSchema } from '@/lib/validations';
import { apiHandler, logAudit } from '@/lib/api-utils';

export const GET = apiHandler(async (req: Request) => {
  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get('page') || '1', 10);
  const limit = parseInt(url.searchParams.get('limit') || '10', 10);
  
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    prisma.member.findMany({ skip, take: limit, orderBy: { lastName: 'asc' } }),
    prisma.member.count()
  ]);

  return NextResponse.json({
    data,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) }
  });
});

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const validData = createMemberSchema.parse(body); // Valida usando Zod (Equivalente a class-validator)

  const newMember = await prisma.member.create({
    data: {
      ...validData,
      joinDate: validData.joinDate ? new Date(validData.joinDate) : new Date()
    }
  });

  await logAudit("ADMIN_USER_ID", "CREATE", "Member", newMember.id, validData);

  return NextResponse.json(newMember, { status: 201 });
});
