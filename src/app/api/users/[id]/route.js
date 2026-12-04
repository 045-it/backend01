import { NextResponse } from 'next/server';
import db from '../../../lib/db';

// 1. GET By ID: ดึงข้อมูลผู้ใช้ตาม ID จากฐานข้อมูลจริง
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const [rows] = await db.query('SELECT * FROM tbl_users WHERE id = ?', [id]);

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: `ไม่พบข้อมูลผู้ใช้ ID ${id}` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `ดึงข้อมูลผู้ใช้คนที่ ${id} สำเร็จ`,
        data: rows[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET by ID error:', error);
    return NextResponse.json(
      { success: false, message: 'Server Error', details: error.message },
      { status: 500 }
    );
  }
}

// 2. PUT By ID: อัปเดตข้อมูลผู้ใช้ทั้งชุดลงฐานข้อมูลจริง
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { firstname, fullname, lastname, username, password, status } = body;

    const [result] = await db.query(
      'UPDATE tbl_users SET firstname = ?, fullname = ?, lastname = ?, username = ?, password = ?, status = ? WHERE id = ?',
      [firstname, fullname, lastname, username, password, status, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: `ไม่พบข้อมูลผู้ใช้ ID ${id}` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `อัปเดตข้อมูลผู้ใช้คนที่ ${id} สำเร็จ`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { success: false, message: 'Server Error', details: error.message },
      { status: 500 }
    );
  }
}

// 3. PATCH By ID: แก้ไขข้อมูลบางส่วนลงฐานข้อมูลจริง
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const fields = Object.keys(body);
    const values = Object.values(body);

    if (fields.length === 0) {
      return NextResponse.json(
        { success: false, message: 'ไม่มีข้อมูลที่ต้องการแก้ไข' },
        { status: 400 }
      );
    }

    const setClause = fields.map((field) => `${field} = ?`).join(', ');
    const [result] = await db.query(
      `UPDATE tbl_users SET ${setClause} WHERE id = ?`,
      [...values, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: `ไม่พบข้อมูลผู้ใช้ ID ${id}` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `แก้ไขข้อมูลบางส่วนของผู้ใช้คนที่ ${id} สำเร็จ`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PATCH error:', error);
    return NextResponse.json(
      { success: false, message: 'Server Error', details: error.message },
      { status: 500 }
    );
  }
}

// 4. DELETE By ID: ลบข้อมูลผู้ใช้จากฐานข้อมูลจริง
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const [result] = await db.query('DELETE FROM tbl_users WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: `ไม่พบข้อมูลผู้ใช้ ID ${id}` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `ลบข้อมูลผู้ใช้คนที่ ${id} สำเร็จ`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { success: false, message: 'Server Error', details: error.message },
      { status: 500 }
    );
  }
}