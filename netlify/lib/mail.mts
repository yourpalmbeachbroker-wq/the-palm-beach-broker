// Correos por SMTP. Con Gmail: SMTP_USER = la cuenta y SMTP_PASS = una contraseña de aplicación.
import nodemailer from 'nodemailer';

export interface Mail {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}
export type SendMail = (mail: Mail) => Promise<void>;

/** Devuelve null si el correo no está configurado. */
export function createMailer(env: NodeJS.ProcessEnv, fromName: string): SendMail | null {
  const { SMTP_USER, SMTP_PASS, SMTP_HOST = 'smtp.gmail.com', SMTP_PORT = '465' } = env;
  if (!SMTP_USER || !SMTP_PASS) return null;
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 4000,
  });
  return async (mail) => {
    await transport.sendMail({ from: { name: fromName, address: SMTP_USER }, ...mail });
  };
}
