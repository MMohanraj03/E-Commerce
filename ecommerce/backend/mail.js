const nm = require('nodemailer');

const t = nm.createTransport({
  service: 'gmail',
  auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
});

const wrap = (h) => `
  <div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:24px auto;background:#FAF8F5;border:1px solid #E5E0D8;border-radius:12px;overflow:hidden;">
    <div style="background:#1B4332;padding:24px;text-align:center;">
      <h1 style="color:#FAF8F5;margin:0;font-size:24px;letter-spacing:1px;">LEAF &amp; KETTLE</h1>
      <p style="color:#C9A227;margin:4px 0 0;font-size:12px;text-transform:uppercase;letter-spacing:2px;">Single-Estate Tea &amp; Lifestyle</p>
    </div>
    <div style="padding:28px;color:#14231E;line-height:1.6;background:#FFFFFF;">
      ${h}
    </div>
    <div style="padding:16px 24px;text-align:center;color:#6B7280;font-size:12px;background:#FAF8F5;">
      © ${new Date().getFullYear()} Leaf &amp; Kettle. Questions? Reply to this email.
    </div>
  </div>
`;

module.exports = async (to, subject, html) => {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return;
  try {
    await t.sendMail({
      from: `"Leaf & Kettle" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html: wrap(html),
    });
  } catch (e) {
    console.error('mail failed', e.message);
  }
};
