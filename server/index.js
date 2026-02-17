/**
 * Optional backend: serves the site and accepts ticket submissions,
 * emailing them to a list. Set env vars (see .env.example) and run: node server/index.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
var path = require('path');
var express = require('express');
var cors = require('cors');
var nodemailer = require('nodemailer');

var app = express();
var PORT = process.env.PORT || 3000;
var LIST = (process.env.TICKET_EMAIL_LIST || '').trim().split(',').map(function (e) { return e.trim(); }).filter(Boolean);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

app.post('/api/ticket', function (req, res) {
  var type = req.body.type || '';
  var description = req.body.description || '';
  var team = req.body.team || '';
  var email = req.body.email || '';

  if (!description.trim()) {
    return res.status(400).json({ error: 'description is required' });
  }

  if (LIST.length === 0) {
    console.error('TICKET_EMAIL_LIST is not set');
    return res.status(500).json({ error: 'Ticket recipient list not configured' });
  }

  var transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    } : undefined
  });

  var typeLabel = { more_resources: 'More resources', team_issue: 'Team/project issue', other: 'Other' }[type] || type;
  var subject = 'Resource hub ticket: ' + typeLabel;
  var text = [
    'Type: ' + typeLabel,
    'Description: ' + description,
    team ? 'Team/Project: ' + team : '',
    email ? 'From: ' + email : ''
  ].filter(Boolean).join('\n');

  var mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@localhost',
    to: LIST[0],
    bcc: LIST.slice(1),
    subject: subject,
    text: text
  };

  transporter.sendMail(mailOptions)
    .then(function () {
      res.status(200).json({ ok: true });
    })
    .catch(function (err) {
      console.error('Send mail error:', err);
      res.status(500).json({ error: 'Failed to send ticket' });
    });
});

app.listen(PORT, function () {
  console.log('Server at http://localhost:' + PORT);
  if (LIST.length === 0) {
    console.warn('TICKET_EMAIL_LIST is empty — ticket form will not send emails until you set it.');
  }
});
