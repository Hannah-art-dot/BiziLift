// Mock email transporter for development/testing
const transporter = {
  sendMail: async (mailOptions) => {
    console.log('📧 Mock Email Sent:', {
      to: mailOptions.to,
      subject: mailOptions.subject
    });
    return { 
      messageId: 'mock-' + Date.now(),
      accepted: [mailOptions.to],
      response: '250 Message accepted'
    };
  },
  verify: (callback) => {
    console.log('✅ Mock email transporter ready (development mode)');
    if (callback) callback(null, true);
    return Promise.resolve(true);
  }
};

module.exports = transporter;
