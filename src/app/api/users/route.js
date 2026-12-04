import { NextResponse } from 'next/server';
import db from '../../lib/db';

export async function GET() {
  try {

     const [rows] = await db.query('SELECT * FROM tbl_users');

    return NextResponse.json({
      status: 'ok',
      total: rows.length,
      data: rows,
    });
  } catch (err) {
    console.error('Database query error:', err);
    return NextResponse.json(
      { error: 'Database error', details: err.message },
      { status: 500 }
    );
  }
}
export async function POST(request) {
  try {
    const body = await request.json();
    const { firstname, fullname, lastname, username, password, status } = body;

    const [result] = await db.query(
      'INSERT INTO tbl_users (firstname, fullname, lastname, username, password, status) VALUES (?, ?, ?, ?, ?, ?)',
      [firstname, fullname, lastname, username, password, status || 'active']
    );

    return NextResponse.json(
      {
        status: 'ok',
        message: 'เพิ่มข้อมูลผู้ใช้สำเร็จ',
        insertId: result.insertId,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Database insert error:', err);
    return NextResponse.json(
      { error: 'Database error', details: err.message },
      { status: 500 }
    );
  }
}