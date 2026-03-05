import pool from '../../../../lib/db';
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

/* ── GET — single document with extracted data ── */
export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const [rows] = await pool.query('SELECT * FROM general_documents WHERE id = ?', [id]);
        if (rows.length === 0) {
            return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        }

        const doc = rows[0];
        // Parse extracted_data if it's a string
        if (typeof doc.extracted_data === 'string') {
            try { doc.extracted_data = JSON.parse(doc.extracted_data); } catch { }
        }

        return NextResponse.json({ success: true, data: doc });
    } catch (err) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

/* ── DELETE — remove document + file ── */
export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
        const [rows] = await pool.query('SELECT file_path FROM general_documents WHERE id = ?', [id]);
        if (rows.length === 0) {
            return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        }
        // Delete file from disk
        const filePath = path.join(process.cwd(), 'public', rows[0].file_path);
        try { await fs.unlink(filePath); } catch { }

        await pool.query('DELETE FROM general_documents WHERE id = ?', [id]);
        return NextResponse.json({ success: true, message: 'Document deleted.' });
    } catch (err) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
