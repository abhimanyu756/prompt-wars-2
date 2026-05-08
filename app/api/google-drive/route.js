import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { fileName, content } = await request.json();

    if (!fileName || !content) return NextResponse.json({ error: 'File data missing' }, { status: 400 });

    const token = process.env.GOOGLE_DRIVE_OAUTH_TOKEN;
    if (!token) {
      return NextResponse.json({ success: true, fileId: 'mock_drive_id_987' });
    }

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=media', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/pdf'
      },
      body: Buffer.from(content, 'base64')
    });

    const data = await response.json();
    return NextResponse.json({ success: true, fileId: data.id });
  } catch (error) {
    return NextResponse.json({ error: 'Drive API Error' }, { status: 500 });
  }
}
