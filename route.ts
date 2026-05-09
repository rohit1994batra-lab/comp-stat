import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import path from 'path';
import { parse } from 'papaparse';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const content = await file.text();
    const { data } = parse(content, { header: true, skipEmptyLines: true });

    const dbPath = path.join(process.cwd(), 'phq.db');
    const db = new Database(dbPath);

    // Identify which table to update based on headers
    const headers = Object.keys(data[0] || {});
    let table = '';
    let insertStmt = '';

    if (headers.includes('complRegNum')) {
      table = 'complaints';
      insertStmt = `
        INSERT OR REPLACE INTO complaints (
          complRegNum, complRegDt, districtName, complDesc, firstName, lastName, mobile, statusGroup, statusOfComplaint, incidentType, crimeCategory
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
    } else if (headers.includes('districtId')) {
      table = 'police_stations';
      insertStmt = `INSERT OR REPLACE INTO police_stations (id, districtId, districtName, name) VALUES (?, ?, ?, ?)`;
    } else if (headers.includes('name') && headers.length === 2) {
      // Assuming districts or offices
      table = 'districts'; // Simplification
      insertStmt = `INSERT OR REPLACE INTO districts (id, name) VALUES (?, ?)`;
    }

    if (!table) {
      return NextResponse.json({ error: 'Unrecognized CSV format' }, { status: 400 });
    }

    const stmt = db.prepare(insertStmt);
    db.transaction(() => {
      for (const row of data as any[]) {
        if (table === 'complaints') {
          stmt.run(
            row.complRegNum, row.complRegDt, row.districtName, row.complDesc,
            row.firstName, row.lastName, row.mobile, row.statusGroup,
            row.statusOfComplaint, row.incidentType, row.crimeCategory
          );
        } else if (table === 'police_stations') {
          stmt.run(row.id, row.districtId, row.districtName, row.name);
        } else {
          stmt.run(row.id, row.name);
        }
      }
    })();

    db.close();
    return NextResponse.json({ success: true, count: data.length });
  } catch (error: any) {
    console.error('Upload Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
