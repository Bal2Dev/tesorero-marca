import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;

    // Minimum mockup validation for the auth endpoint
    if (!email || !password) {
      return NextResponse.json({ message: 'Email y contraseña requeridos', statusCode: 400 }, { status: 400 });
    }

    if (email === 'admin@logia.com' && password === 'admin987') {
      // Mock JWT token
      return NextResponse.json({ 
        token: 'mock-jwt-token-12345',
        user: { email, role: 'ADMIN' }
      });
    }

    return NextResponse.json({ message: 'Credenciales inválidas', statusCode: 401 }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ message: 'Error interno del servidor', statusCode: 500 }, { status: 500 });
  }
}
