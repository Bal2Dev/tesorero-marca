import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { updateMemberSchema } from '@/lib/validations';
import { apiHandler, logAudit } from '@/lib/api-utils';

export const GET = apiHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const params = await context.params;
  const member = await prisma.member.findUnique({ where: { id: params.id } });
  if (!member) return NextResponse.json({ error: 'Miembro no encontrado' }, { status: 404 });
  return NextResponse.json(member);
});

export const PUT = apiHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const params = await context.params;
  const body = await req.json();
  const validData = updateMemberSchema.parse(body);

  const updatedMember = await prisma.member.update({
    where: { id: params.id },
    data: validData
  });

  await logAudit("ADMIN", "UPDATE", "Member", updatedMember.id, validData);

  return NextResponse.json(updatedMember);
});

export const DELETE = apiHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const params = await context.params;
  await prisma.member.delete({ where: { id: params.id } });
  await logAudit("ADMIN", "DELETE", "Member", params.id);
  
  return new NextResponse(null, { status: 204 });
});
