const nodemailer = require('nodemailer');
const { google } = require('googleapis');

const oauth2Client = new google.auth.OAuth2(
  process.env.CLIENT_ID,
  process.env.CLIENT_SECRET
);
oauth2Client.setCredentials({ refresh_token: process.env.REFRESH_TOKEN });

const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

const messageBuilder = nodemailer.createTransport({
  streamTransport: true,
  buffer: true,
});

const sendMail = async (to, subject, text, html) => {
  try {
    const built = await messageBuilder.sendMail({
      from: `"ABC Bank" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    const raw = built.message.toString('base64url');

    const res = await gmail.users.messages.send({
      userId: 'me',
      requestBody: { raw },
    });

  } catch (err) {
   throw new Error(`Failed to send email: ${err.message}`);
  }
};

const sendMailSilently = async (to, subject, text, html) => {
try{
    await sendMail(to, subject, text, html);
  } catch (err) {
    console.error(`Failed to send email: ${err.message}`);
  }
}

const registerEmail=async(user,email)=>{ 
    const to=email;
    const subject="Welcome to ABC Bank";
    const text=`Hello ${user}.\n\n welcome to our community.\nWe are glad to have you on board\n\nwith regards\nBackend ledger team`;
    const html=`<p>Hello ${user}.</p><p> welcome to our community.</p><p>We are glad to have you on board</p><br><p>with regards</p>Backend ledger team`;
    await sendMailSilently(to,subject,text,html);
}

const verifyEmail=async(email,otp,otpHtml)=>{
    const to=email;
    const subject="Verify your email address"; 
    const text=`Your OTP is ${otp}`;
    const html=otpHtml; 
    await sendMail(to,subject,text,html);
}

const sendTransactionEmailSender=async(sender,receiver,email,amount)=>{
  const to=email;
  const subject="Transaction Alert!"
  const text=`${sender}, your transaction to ${receiver} has been done successfully.\nRs ${amount} has been debited from your account`
  const html=`<p>${sender}, your transaction to ${receiver} has been done successfully</p><br><p>Rs ${amount} has been debited from your account</p>`
  await sendMailSilently(to,subject,text,html)
}

const sendTransactionEmailReceiver=async(sender,receiver,email,amount)=>{
  const to=email;
  const subject="Transaction Alert!"
  const text=`Dear ${receiver}, \nRs ${amount} has been credited to your account from ${sender}`
  const html=`<p>Dear ${receiver},</p><br><p>\nRs ${amount} has been credited to your account from ${sender}</p>`
  await sendMailSilently(to,subject,text,html)
}

const sendCashDepositedEmail=async(user,amount,email)=>{
  const to=email;
  const subject="Cash Successfully Deposited"
  const text=`Dear ${user}, Rs.${amount} has been deposited to your account successfully`
  const html=`<p>Dear ${user}, Rs.${amount} has been deposited to your account successfully</p>`
  await sendMailSilently(to,subject,text,html)

}

module.exports.registerEmail=registerEmail
module.exports.sendTransactionEmailSender=sendTransactionEmailSender
module.exports.sendTransactionEmailReceiver=sendTransactionEmailReceiver
module.exports.sendCashDepositedEmail=sendCashDepositedEmail
module.exports.verifyEmail=verifyEmail

