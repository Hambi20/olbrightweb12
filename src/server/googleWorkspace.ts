import { google } from 'googleapis';
import { db } from './db';

// Helper to instantiate OAuth2 client with user's Access Token
export function getOAuth2Client(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  return oauth2Client;
}

// ==========================================
// GOOGLE SHEETS INTEGRATION
// ==========================================

export async function exportStudentsToSheet(accessToken: string, title?: string) {
  const auth = getOAuth2Client(accessToken);
  const sheets = google.sheets({ version: 'v4', auth });
  const database = db.get();
  const students = database.students || [];

  const sheetTitle = title || `OL-BRIGHT_Students_Export_${new Date().toISOString().split('T')[0]}`;

  // 1. Create a new Google Spreadsheet
  const spreadsheet = await sheets.spreadsheets.create({
    requestBody: {
      properties: {
        title: sheetTitle
      },
      sheets: [
        {
          properties: {
            title: 'Student Registrations',
            gridProperties: {
              frozenRowCount: 1
            }
          }
        }
      ]
    }
  });

  const spreadsheetId = spreadsheet.data.spreadsheetId;
  const spreadsheetUrl = spreadsheet.data.spreadsheetUrl;

  if (!spreadsheetId) {
    throw new Error('Failed to create spreadsheet in Google Drive');
  }

  // 2. Prepare headers and rows
  const headers = [
    'Application Number',
    'Student ID',
    'Photo URL',
    'Full Name',
    'Phone',
    'Email',
    'Gender',
    'Shift',
    'Residence',
    'Campus',
    'Study Level',
    'Program',
    'Referral Code',
    'Fee Total (ETB)',
    'Payment Status',
    'Application Status',
    'Emergency Contact',
    'Created Date'
  ];

  const rows = students.map((s) => {
    const campus = database.campuses.find((c) => c.id === s.campusId)?.name.en || s.campusId;
    const prog = database.programs.find((p) => p.id === s.programId)?.name.en || s.programId;
    const emergencyStr = s.emergencyContact ? `${s.emergencyContact.name} (${s.emergencyContact.phone})` : 'N/A';
    return [
      s.applicationNumber,
      s.studentId || 'Pending',
      s.studentPhotoUrl || s.documents?.photoUrl || 'No Photo',
      s.fullName,
      s.phone,
      s.email || 'N/A',
      s.gender || 'N/A',
      s.shift || 'REGULAR',
      s.residence,
      campus,
      s.studyLevel,
      prog,
      s.referralCode || 'None',
      s.feeBreakdown?.finalTotal || 0,
      s.paymentStatus,
      s.status,
      emergencyStr,
      s.createdAt ? new Date(s.createdAt).toLocaleString() : ''
    ];
  });

  // 3. Write Values to Sheet
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Student Registrations!A1',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [headers, ...rows]
    }
  });

  // 4. Format header row styling (Navy Blue background, white bold text)
  try {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            repeatCell: {
              range: {
                sheetId: 0,
                startRowIndex: 0,
                endRowIndex: 1
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.08, green: 0.15, blue: 0.28 }, // #142647 Navy Blue
                  textFormat: {
                    bold: true,
                    foregroundColor: { red: 1, green: 1, blue: 1 },
                    fontSize: 11
                  },
                  horizontalAlignment: 'CENTER'
                }
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)'
            }
          }
        ]
      }
    });
  } catch (styleErr) {
    console.warn('Formatting spreadsheet failed non-fatally:', styleErr);
  }

  return {
    spreadsheetId,
    spreadsheetUrl,
    exportedCount: students.length
  };
}

export async function exportPaymentsToSheet(accessToken: string, title?: string) {
  const auth = getOAuth2Client(accessToken);
  const sheets = google.sheets({ version: 'v4', auth });
  const database = db.get();
  const payments = database.payments || [];

  const sheetTitle = title || `OL-BRIGHT_Financial_Ledger_${new Date().toISOString().split('T')[0]}`;

  const spreadsheet = await sheets.spreadsheets.create({
    requestBody: {
      properties: { title: sheetTitle },
      sheets: [
        {
          properties: {
            title: 'Financial Payments',
            gridProperties: { frozenRowCount: 1 }
          }
        }
      ]
    }
  });

  const spreadsheetId = spreadsheet.data.spreadsheetId;
  const spreadsheetUrl = spreadsheet.data.spreadsheetUrl;

  if (!spreadsheetId) {
    throw new Error('Failed to create financial ledger spreadsheet');
  }

  const headers = [
    'Payment ID',
    'Application No.',
    'Student Name',
    'Phone',
    'Amount (ETB)',
    'Payment Method',
    'Reference No.',
    'Status',
    'Verified By',
    'Verified At',
    'Created At'
  ];

  const rows = payments.map((p) => {
    const s = database.students.find((std) => std.id === p.studentId);
    return [
      p.id,
      p.applicationNumber,
      s?.fullName || 'N/A',
      s?.phone || 'N/A',
      p.amount,
      p.method,
      p.referenceNumber || 'N/A',
      p.status,
      p.verifiedBy || 'N/A',
      p.verifiedAt ? new Date(p.verifiedAt).toLocaleString() : 'N/A',
      p.createdAt ? new Date(p.createdAt).toLocaleString() : ''
    ];
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Financial Payments!A1',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [headers, ...rows]
    }
  });

  return {
    spreadsheetId,
    spreadsheetUrl,
    exportedCount: payments.length
  };
}

export async function importStudentsFromSheet(accessToken: string, spreadsheetIdOrUrl: string, rangeName = 'A1:Z1000') {
  const auth = getOAuth2Client(accessToken);
  const sheets = google.sheets({ version: 'v4', auth });

  // Extract spreadsheet ID if full URL was pasted
  let spreadsheetId = spreadsheetIdOrUrl.trim();
  const match = spreadsheetId.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (match) {
    spreadsheetId = match[1];
  }

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: rangeName
  });

  const values = response.data.values;
  if (!values || values.length <= 1) {
    throw new Error('No data rows found in Google Sheet (Sheet must have headers in row 1)');
  }

  const headers = values[0].map((h: string) => String(h).toLowerCase().trim());
  const rows = values.slice(1);

  const importedStudents: any[] = [];

  db.save((database) => {
    rows.forEach((row: any[]) => {
      if (!row || row.length === 0) return;

      const getVal = (possibleNames: string[]) => {
        for (const name of possibleNames) {
          const idx = headers.findIndex((h) => h.includes(name));
          if (idx !== -1 && row[idx] !== undefined) {
            return String(row[idx]).trim();
          }
        }
        return '';
      };

      const fullName = getVal(['full name', 'name', 'student name']) || 'Imported Student';
      const phone = getVal(['phone', 'mobile', 'contact']) || '0900000000';
      const residence = getVal(['residence', 'address', 'city', 'location']) || 'Addis Ababa';
      const campusId = (getVal(['campus']) || 'ADDIS_ABABA').toUpperCase();
      const studyLevel = (getVal(['study level', 'level']) || 'DEGREE').toUpperCase();
      const programId = (getVal(['program']) || 'DEGREE_REGULAR').toUpperCase();
      const referralCode = getVal(['referral', 'promo', 'code']) || undefined;

      const rand = Math.floor(1000 + Math.random() * 9000);
      const appNum = `GSHEET-2026-${rand}`;

      const campusObj = database.campuses.find((c) => c.id === campusId || c.name.en.toLowerCase().includes(campusId.toLowerCase())) || database.campuses[0];
      const progObj = database.programs.find((p) => p.id === programId || p.name.en.toLowerCase().includes(programId.toLowerCase())) || database.programs[0];

      const fees = progObj ? db.getProgramFees(progObj, campusObj.id) : { registrationFee: 500, tuitionFee: 3500 };

      const newStudent: any = {
        id: `stu_gsheet_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        applicationNumber: appNum,
        fullName,
        phone,
        residence,
        campusId: campusObj.id,
        studyLevel: studyLevel as any,
        programId: progObj.id,
        referralCode,
        paymentStatus: 'VERIFIED',
        status: 'REGISTERED',
        feeBreakdown: {
          registrationFee: fees.registrationFee,
          tuitionFee: fees.tuitionFee,
          discountAmount: 0,
          finalTotal: fees.registrationFee + fees.tuitionFee
        },
        createdAt: new Date().toISOString()
      };

      database.students.unshift(newStudent);
      importedStudents.push(newStudent);
    });
  });

  return {
    importedCount: importedStudents.length,
    students: importedStudents
  };
}

// ==========================================
// GMAIL INTEGRATION
// ==========================================

function createRawEmailMessage({
  to,
  from,
  subject,
  bodyHtml,
  bodyText
}: {
  to: string;
  from?: string;
  subject: string;
  bodyHtml?: string;
  bodyText?: string;
}) {
  const content = bodyHtml || bodyText || '';
  const messageParts = [
    `To: ${to}`,
    from ? `From: ${from}` : '',
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: =?utf-8?B?${Buffer.from(subject).toString('base64')}?=`,
    '',
    content
  ].filter(Boolean);

  const rawMessage = messageParts.join('\r\n');

  return Buffer.from(rawMessage)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function sendGmailMessage(
  accessToken: string,
  {
    to,
    subject,
    bodyHtml,
    bodyText
  }: {
    to: string;
    subject: string;
    bodyHtml?: string;
    bodyText?: string;
  }
) {
  const auth = getOAuth2Client(accessToken);
  const gmail = google.gmail({ version: 'v1', auth });

  const raw = createRawEmailMessage({ to, subject, bodyHtml, bodyText });

  const res = await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw }
  });

  return {
    id: res.data.id,
    threadId: res.data.threadId,
    status: 'SENT'
  };
}

export async function broadcastGmailMessages(
  accessToken: string,
  {
    recipients,
    subject,
    bodyHtml
  }: {
    recipients: string[];
    subject: string;
    bodyHtml: string;
  }
) {
  let successCount = 0;
  let failCount = 0;
  const errors: string[] = [];

  for (const email of recipients) {
    if (!email || !email.includes('@')) continue;
    try {
      await sendGmailMessage(accessToken, { to: email, subject, bodyHtml });
      successCount++;
    } catch (err: any) {
      failCount++;
      errors.push(`Failed for ${email}: ${err.message}`);
    }
  }

  return {
    totalTargeted: recipients.length,
    successCount,
    failCount,
    errors
  };
}

export async function listGmailMessages(accessToken: string, maxResults = 10) {
  const auth = getOAuth2Client(accessToken);
  const gmail = google.gmail({ version: 'v1', auth });

  const listRes = await gmail.users.messages.list({
    userId: 'me',
    maxResults
  });

  const messages = listRes.data.messages || [];
  const detailedMessages = [];

  for (const msg of messages.slice(0, 5)) {
    if (!msg.id) continue;
    try {
      const detail = await gmail.users.messages.get({
        userId: 'me',
        id: msg.id,
        format: 'full'
      });

      const headers = detail.data.payload?.headers || [];
      const getHeader = (name: string) => headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';

      detailedMessages.push({
        id: msg.id,
        snippet: detail.data.snippet,
        subject: getHeader('Subject'),
        from: getHeader('From'),
        date: getHeader('Date')
      });
    } catch (e) {
      // skip unreadable
    }
  }

  return detailedMessages;
}
