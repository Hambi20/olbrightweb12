import nodemailer from 'nodemailer';
import { AdminEmailNotification, StudentRegistration } from '../types';
import { db } from './db';

// Helper to create or retrieve Nodemailer transporter if credentials are available
function getTransporter() {
  const host = process.env.SMTP_HOST || process.env.EMAIL_HOST;
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  const port = Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 587);

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
  }
  return null;
}

/**
 * Automatically sends a summary email to registered admins when a new student completes a registration.
 */
export async function sendAdminRegistrationSummaryEmail(
  student: StudentRegistration,
  triggerSource: 'STUDENT_PORTAL' | 'TELEGRAM_BOT' = 'STUDENT_PORTAL'
): Promise<AdminEmailNotification> {
  const database = db.get();
  const settings = database.settings;

  // Compile unique recipient list (ensuring olbrightcollege@gmail.com and olbrighcollege@gmail.com are included)
  const defaultAdmins = ['olbrightcollege@gmail.com', 'olbrightcollege@gmail.com'];
  const configuredEmails = settings.adminNotificationEmails || [];
  const adminUserEmails = database.adminUsers.map((u) => u.email).filter(Boolean);
  const mainEmail = settings.mainEmail ? [settings.mainEmail] : [];

  const recipientSet = new Set<string>([
    ...defaultAdmins,
    ...configuredEmails,
    ...adminUserEmails,
    ...mainEmail
  ]);
  const recipients = Array.from(recipientSet);

  // Look up related entities
  const campus = database.campuses.find((c) => c.id === student.campusId);
  const entrance = database.entrances.find((e) => e.id === student.entranceId);
  const program = database.programs.find((p) => p.id === student.programId);

  const campusName = campus?.name.en || student.campusId;
  const entranceName = entrance?.name.en || student.entranceId;
  const programName = program?.name.en || student.programId;

  const subject = `🎓 New Student Registration [${student.applicationNumber}]: ${student.fullName} - OL-BRIGHT College`;

  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #0f172a; color: #e2e8f0; margin: 0; padding: 20px; }
    .container { max-width: 650px; margin: 0 auto; background-color: #1e293b; border-radius: 12px; border: 1px solid #334155; overflow: hidden; }
    .header { background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%); padding: 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0 0; font-size: 13px; opacity: 0.9; }
    .badge { display: inline-block; background-color: #38bdf8; color: #0f172a; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: bold; margin-top: 8px; text-transform: uppercase; }
    .content { padding: 24px; }
    .section-title { font-size: 14px; font-weight: 700; color: #f97316; border-bottom: 1px solid #334155; padding-bottom: 8px; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.5px; }
    .grid { display: table; width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .row { display: table-row; }
    .cell-label { display: table-cell; padding: 8px 12px; font-size: 12px; color: #94a3b8; font-weight: 600; width: 35%; border-bottom: 1px solid #334155; }
    .cell-value { display: table-cell; padding: 8px 12px; font-size: 13px; color: #f8fafc; font-weight: 700; border-bottom: 1px solid #334155; }
    .fee-box { background-color: #0f172a; border: 1px solid #334155; border-radius: 8px; padding: 16px; margin-top: 16px; }
    .fee-row { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0; color: #cbd5e1; }
    .fee-total { font-size: 16px; font-weight: 800; color: #f97316; border-top: 1px solid #334155; padding-top: 8px; margin-top: 8px; }
    .footer { background-color: #0f172a; padding: 16px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #334155; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>OL-BRIGHT INTERNATIONAL COLLEGE</h1>
      <p>Official Admin Registration Summary Notification</p>
      <span class="badge">Source: ${triggerSource.replace('_', ' ')}</span>
    </div>

    <div class="content">
      <div class="section-title">👤 Student Personal Details</div>
      <div class="grid">
        <div class="row">
          <div class="cell-label">Application Number</div>
          <div class="cell-value" style="color: #f97316; font-family: monospace;">${student.applicationNumber}</div>
        </div>
        <div class="row">
          <div class="cell-label">Full Name</div>
          <div class="cell-value">${student.fullName}</div>
        </div>
        <div class="row">
          <div class="cell-label">Phone Number</div>
          <div class="cell-value">${student.phone}</div>
        </div>
        <div class="row">
          <div class="cell-label">Residence / City</div>
          <div class="cell-value">${student.residence || 'N/A'}</div>
        </div>
        <div class="row">
          <div class="cell-label">Telegram Username</div>
          <div class="cell-value">${student.telegramUsername ? `@${student.telegramUsername}` : 'N/A (ID: ' + student.telegramUserId + ')'}</div>
        </div>
        <div class="row">
          <div class="cell-label">Language Preference</div>
          <div class="cell-value">${student.language.toUpperCase()}</div>
        </div>
      </div>

      <div class="section-title">🎓 Academic Program Details</div>
      <div class="grid">
        <div class="row">
          <div class="cell-label">Selected Campus</div>
          <div class="cell-value">${campusName}</div>
        </div>
        <div class="row">
          <div class="cell-label">Entrance Exam Result / Score</div>
          <div class="cell-value">${student.entranceResult || entranceName}</div>
        </div>
        <div class="row">
          <div class="cell-label">Study Level</div>
          <div class="cell-value">${student.studyLevel}</div>
        </div>
        <div class="row">
          <div class="cell-label">Program</div>
          <div class="cell-value">${programName}</div>
        </div>
      </div>

      <div class="section-title">💳 Financial & Fee Summary</div>
      <div class="fee-box">
        <div class="fee-row">
          <span>Registration Fee:</span>
          <span>${student.feeBreakdown?.originalRegistrationFee || 0} ETB</span>
        </div>
        <div class="fee-row">
          <span>Monthly Tuition Fee:</span>
          <span>${student.feeBreakdown?.originalTuitionFee || 0} ETB</span>
        </div>
        ${
          student.feeBreakdown?.discountAmount && student.feeBreakdown.discountAmount > 0
            ? `<div class="fee-row" style="color: #c084fc; font-weight: bold;">
                <span>Promo Discount (${student.referralCode || 'Applied'}):</span>
                <span>-${student.feeBreakdown.discountAmount} ETB</span>
               </div>`
            : ''
        }
        <div class="fee-row fee-total">
          <span>Total Fee Due:</span>
          <span>${student.feeBreakdown?.finalTotal || 0} ETB</span>
        </div>
      </div>

      <div style="margin-top: 20px; font-size: 12px; color: #94a3b8;">
        <strong>Current Status:</strong> <span style="color: #38bdf8;">${student.status}</span> | 
        <strong>Payment Status:</strong> <span style="color: #facc15;">${student.paymentStatus}</span><br>
        <strong>Timestamp:</strong> ${new Date(student.createdAt).toLocaleString()}
      </div>
    </div>

    <div class="footer">
      This is an automated administrative email dispatch from OL-BRIGHT College Student Registration Portal.<br>
      Recipients: ${recipients.join(', ')}
    </div>
  </div>
</body>
</html>
  `;

  const textBody = `
OL-BRIGHT INTERNATIONAL COLLEGE
Admin Registration Summary Notification
--------------------------------------------------
Application Number: ${student.applicationNumber}
Student Name: ${student.fullName}
Phone Number: ${student.phone}
Residence: ${student.residence || 'N/A'}
Telegram: ${student.telegramUsername ? '@' + student.telegramUsername : 'ID ' + student.telegramUserId}

Campus: ${campusName}
Intake: ${entranceName}
Program: ${programName} (${student.studyLevel})

Reg Fee: ${student.feeBreakdown?.originalRegistrationFee} ETB
Tuition Fee: ${student.feeBreakdown?.originalTuitionFee} ETB
Discount: ${student.feeBreakdown?.discountAmount || 0} ETB
Total Fee Due: ${student.feeBreakdown?.finalTotal} ETB

Status: ${student.status} (${student.paymentStatus})
Registration Source: ${triggerSource}
Submitted At: ${new Date(student.createdAt).toLocaleString()}
  `.trim();

  let status: 'SENT' | 'SIMULATED' | 'FAILED' = 'SIMULATED';
  let errorMessage: string | undefined = undefined;

  const transporter = getTransporter();
  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"${settings.aboutUs?.en ? 'OL-BRIGHT College Portal' : 'OL-BRIGHT'}" <${settings.mainEmail || 'olbrightcollege@gmail.com'}>`,
        to: recipients,
        subject,
        text: textBody,
        html: htmlBody
      });
      status = 'SENT';
      console.log(`[EMAIL NOTIFIER] Email sent successfully to ${recipients.join(', ')}`);
    } catch (err: any) {
      console.error('[EMAIL NOTIFIER] Error sending email via SMTP:', err);
      status = 'FAILED';
      errorMessage = err.message || 'SMTP dispatch error';
    }
  } else {
    console.log(`[EMAIL NOTIFIER] Simulated email dispatch to registered admins: ${recipients.join(', ')}`);
  }

  const emailRecord: AdminEmailNotification = {
    id: `email_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    studentId: student.id,
    applicationNumber: student.applicationNumber,
    studentName: student.fullName,
    recipients,
    subject,
    htmlBody,
    textBody,
    sentAt: new Date().toISOString(),
    status,
    errorMessage
  };

  db.save((data) => {
    if (!data.adminEmailNotifications) {
      data.adminEmailNotifications = [];
    }
    data.adminEmailNotifications.unshift(emailRecord);
  });

  return emailRecord;
}
