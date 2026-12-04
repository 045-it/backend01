import { NextResponse } from 'next/server';
import db from '../../../lib/db';
import bcrypt from 'bcryptjs';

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

// 2. PUT By ID: แก้ไขข้อมูลผู้ใช้
export async function PUT(req, { params }) {
  try {
    const { id } = await params;

    if (!id || isNaN(Number(id))) {
      return NextResponse.json(
        { error: 'รหัส id ใน URL ไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { firstname, fullname, lastname, username, password, status } = body;

    if (!firstname || !fullname || !lastname || !username || !status) {
      return NextResponse.json(
        {
          error:
            'กรุณากรอกข้อมูลให้ครบถ้วน (firstname, fullname, lastname, username, status)',
        },
        { status: 400 }
      );
    }

    const [targetUser] = await db.query(
      'SELECT id FROM tbl_users WHERE id = ? LIMIT 1',
      [id]
    );

    if (targetUser.length === 0) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ใช้ที่ต้องการแก้ไข' },
        { status: 404 }
      );
    }

    const [duplicateUser] = await db.query(
      'SELECT id FROM tbl_users WHERE username = ? AND id != ? LIMIT 1',
      [username.trim(), id]
    );

    if (duplicateUser.length > 0) {
      return NextResponse.json(
        { error: 'Username นี้ถูกใช้งานโดยผู้ใช้อื่นแล้ว' },
        { status: 409 }
      );
    }

    let sql = `
      UPDATE tbl_users
      SET firstname = ?, fullname = ?, lastname = ?, username = ?, status = ?
      WHERE id = ?
    `;
    const values = [
      firstname.trim(),
      fullname.trim(),
      lastname.trim(),
      username.trim(),
      status.trim(),
      id,
    ];

    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password, 10);
      sql = `
        UPDATE tbl_users
        SET firstname = ?, fullname = ?, lastname = ?, username = ?, password = ?, status = ?
        WHERE id = ?
      `;
      values.splice(4, 0, hashedPassword);
    }

    await db.query(sql, values);

    return NextResponse.json({
      status: 'ok',
      message: 'แก้ไขข้อมูลผู้ใช้สำเร็จ',
      data: {
        id: Number(id),
        firstname: firstname.trim(),
        fullname: fullname.trim(),
        lastname: lastname.trim(),
        username: username.trim(),
        status: status.trim(),
      },
    });
  } catch (err) {
    console.error('Database update error:', err);

    if (err.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: 'ข้อมูลซ้ำในระบบ' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Database error', details: err.message },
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