export const otpTemplate = (title: string, otp: string, minutes: number) => `
  <div style="font-family: Arial, sans-serif">
    <h2>${title}</h2>
    <p>Your code is:</p>
    <p style="font-size: 28px; letter-spacing: 6px"><strong>${otp}</strong></p>
    <p>It expires in ${minutes} minutes. If you did not request it, ignore this email.</p>
  </div>`;
