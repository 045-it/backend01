import { NextResponse } from 'next/server';
import db from '../../lib/db';

export async function GET() {
  try {
    // ดึงข้อมูลผู้ใช้ (ระบุเฉพาะคอลัมน์ที่ต้องใช้ ไม่ดึง password ออกไป)
    const [rows] = await db.query(
      'SELECT id, firstname, fullname, lastname, username, status, created_at, updated_at FROM tbl_users'
    );

    // หรือหากต้องการดึงทุกคอลัมน์:
     //const [rows] = await db.query('SELECT * FROM tbl_users');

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