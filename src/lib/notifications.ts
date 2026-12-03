import nodemailer from 'nodemailer';

const ADMIN_EMAIL = 'admin@qhsebridge.com';
const WHATSAPP_NUMBER = '212708787488'; // Format international

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  cc?: string[];
}

interface NotificationData {
  type: 'order' | 'quote' | 'training_quote' | 'contact';
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  orderNumber?: string;
  items?: Array<{ name: string; quantity?: number; price?: number }>;
  total?: number;
  message?: string;
  company?: string;
  trainingCourse?: string;
}

// Email transporter configuration (using nodemailer)
function getEmailTransporter() {
  // Configure with your SMTP provider (Resend, SendGrid, or nodemailer SMTP)
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER || 'hsebridge0@gmail.com',
      pass: process.env.SMTP_PASSWORD || '',
    },
  });
}

/**
 * Send email notification
 */
export async function sendEmail({ to, subject, html, cc }: EmailOptions): Promise<boolean> {
  try {
    const transporter = getEmailTransporter();

    await transporter.sendMail({
      from: `HSE Bridge <${process.env.SMTP_USER || 'hsebridge0@gmail.com'}>`,
      to,
      cc,
      subject,
      html,
    });

    console.log(`✅ Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('❌ Email error:', error);
    return false;
  }
}

/**
 * Generate WhatsApp message URL
 */
export function generateWhatsAppLink(message: string): string {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
}

/**
 * Send WhatsApp notification (via link or API)
 */
export async function sendWhatsAppNotification(message: string): Promise<string> {
  // For now, return the WhatsApp link
  // In production, integrate with WhatsApp Business API or third-party service
  const link = generateWhatsAppLink(message);
  console.log(`📱 WhatsApp notification prepared: ${link}`);
  return link;
}

/**
 * Build HTML email template
 */
function buildEmailTemplate(data: NotificationData, isAdmin: boolean): string {
  const { type, customerName, customerEmail, customerPhone, orderNumber, items, total, message, company, trainingCourse } = data;

  let title = '';
  let content = '';

  if (isAdmin) {
    // Admin notification
    switch (type) {
      case 'order':
        title = `🛒 Nouvelle commande #${orderNumber}`;
        content = `
          <h2 style="color: #0a74da;">Nouvelle commande reçue</h2>
          <p><strong>Numéro de commande :</strong> ${orderNumber}</p>
          <p><strong>Client :</strong> ${customerName}</p>
          <p><strong>Email :</strong> ${customerEmail || 'N/A'}</p>
          <p><strong>Téléphone :</strong> ${customerPhone}</p>
          ${company ? `<p><strong>Entreprise :</strong> ${company}</p>` : ''}

          <h3>Articles commandés :</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #f4f4f4;">
                <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Produit</th>
                <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Quantité</th>
                <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Prix</th>
              </tr>
            </thead>
            <tbody>
              ${items?.map(item => `
                <tr>
                  <td style="padding: 10px; border: 1px solid #ddd;">${item.name}</td>
                  <td style="padding: 10px; text-align: center; border: 1px solid #ddd;">${item.quantity || '-'}</td>
                  <td style="padding: 10px; text-align: right; border: 1px solid #ddd;">${item.price ? `${item.price} MAD` : 'Sur devis'}</td>
                </tr>
              `).join('') || '<tr><td colspan="3">Aucun article</td></tr>'}
            </tbody>
          </table>

          ${total ? `<p style="margin-top: 20px;"><strong>Total :</strong> ${total} MAD</p>` : ''}
        `;
        break;

      case 'quote':
        title = `💬 Nouvelle demande de devis`;
        content = `
          <h2 style="color: #0a74da;">Nouvelle demande de devis</h2>
          <p><strong>Client :</strong> ${customerName}</p>
          <p><strong>Email :</strong> ${customerEmail || 'N/A'}</p>
          <p><strong>Téléphone :</strong> ${customerPhone}</p>
          ${company ? `<p><strong>Entreprise :</strong> ${company}</p>` : ''}
          ${message ? `<p><strong>Message :</strong><br/>${message}</p>` : ''}

          ${items && items.length > 0 ? `
            <h3>Produits demandés :</h3>
            <ul>
              ${items.map(item => `<li>${item.name}${item.quantity ? ` (Qté: ${item.quantity})` : ''}</li>`).join('')}
            </ul>
          ` : ''}
        `;
        break;

      case 'training_quote':
        title = `🎓 Nouvelle demande de formation`;
        content = `
          <h2 style="color: #0a74da;">Nouvelle demande de devis formation</h2>
          <p><strong>Formation :</strong> ${trainingCourse || 'Non spécifiée'}</p>
          <p><strong>Entreprise :</strong> ${company || 'N/A'}</p>
          <p><strong>Contact :</strong> ${customerName}</p>
          <p><strong>Email :</strong> ${customerEmail || 'N/A'}</p>
          <p><strong>Téléphone :</strong> ${customerPhone}</p>
          ${message ? `<p><strong>Message :</strong><br/>${message}</p>` : ''}
        `;
        break;

      case 'contact':
        title = `📧 Nouveau message de contact`;
        content = `
          <h2 style="color: #0a74da;">Nouveau message reçu</h2>
          <p><strong>De :</strong> ${customerName}</p>
          <p><strong>Email :</strong> ${customerEmail || 'N/A'}</p>
          <p><strong>Téléphone :</strong> ${customerPhone}</p>
          ${message ? `<p><strong>Message :</strong><br/>${message}</p>` : ''}
        `;
        break;
    }
  } else {
    // Client notification
    switch (type) {
      case 'order':
        title = `✅ Confirmation de commande #${orderNumber}`;
        content = `
          <h2 style="color: #0a74da;">Merci pour votre commande !</h2>
          <p>Bonjour ${customerName},</p>
          <p>Votre commande <strong>#${orderNumber}</strong> a bien été enregistrée.</p>
          <p>Nous vous contacterons sous peu pour confirmer les détails et la livraison.</p>

          <h3>Récapitulatif de votre commande :</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #f4f4f4;">
                <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Produit</th>
                <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Quantité</th>
                <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Prix</th>
              </tr>
            </thead>
            <tbody>
              ${items?.map(item => `
                <tr>
                  <td style="padding: 10px; border: 1px solid #ddd;">${item.name}</td>
                  <td style="padding: 10px; text-align: center; border: 1px solid #ddd;">${item.quantity || '-'}</td>
                  <td style="padding: 10px; text-align: right; border: 1px solid #ddd;">${item.price ? `${item.price} MAD` : 'Sur devis'}</td>
                </tr>
              `).join('') || ''}
            </tbody>
          </table>

          ${total ? `<p style="margin-top: 20px;"><strong>Total :</strong> ${total} MAD</p>` : ''}

          <p style="margin-top: 30px;">Pour toute question, contactez-nous :</p>
          <p>📞 <strong>+212 (0)7 08 78 74 88</strong><br/>
          📧 <strong>hsebridge0@gmail.com</strong></p>
        `;
        break;

      case 'quote':
        title = `✅ Demande de devis reçue`;
        content = `
          <h2 style="color: #0a74da;">Demande de devis enregistrée</h2>
          <p>Bonjour ${customerName},</p>
          <p>Nous avons bien reçu votre demande de devis.</p>
          <p>Notre équipe vous contactera dans les plus brefs délais avec une proposition détaillée.</p>

          <p style="margin-top: 30px;">Pour toute question, contactez-nous :</p>
          <p>📞 <strong>+212 (0)7 08 78 74 88</strong><br/>
          📧 <strong>hsebridge0@gmail.com</strong></p>
        `;
        break;

      case 'training_quote':
        title = `✅ Demande de formation reçue`;
        content = `
          <h2 style="color: #0a74da;">Demande de formation enregistrée</h2>
          <p>Bonjour ${customerName},</p>
          <p>Nous avons bien reçu votre demande de formation${trainingCourse ? ` pour <strong>${trainingCourse}</strong>` : ''}.</p>
          <p>Notre équipe vous contactera rapidement pour discuter des modalités et vous proposer un devis adapté à vos besoins.</p>

          <p style="margin-top: 30px;">Pour toute question, contactez-nous :</p>
          <p>📞 <strong>+212 (0)7 08 78 74 88</strong><br/>
          📧 <strong>hsebridge0@gmail.com</strong></p>
        `;
        break;
    }
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #0a74da; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">HSE BRIDGE</h1>
        <p style="margin: 5px 0 0 0; font-size: 14px;">Formation • EPI/EPC • Conseil • Recrutement</p>
      </div>

      <div style="background: #fff; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
        ${content}
      </div>

      <div style="text-align: center; margin-top: 30px; padding: 20px; background: #f9f9f9; border-radius: 8px; font-size: 12px; color: #666;">
        <p><strong>HSE BRIDGE</strong></p>
        <p>🌐 <a href="https://qhsebridge.com" style="color: #0a74da;">www.qhsebridge.com</a></p>
        <p>📧 hsebridge0@gmail.com | 📞 +212 (0)7 08 78 74 88</p>
        <p style="margin-top: 15px;">📍 Maroc</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Build WhatsApp message
 */
function buildWhatsAppMessage(data: NotificationData): string {
  const { type, customerName, customerPhone, orderNumber, items, total, company, trainingCourse } = data;

  let message = '';

  switch (type) {
    case 'order':
      message = `🛒 *NOUVELLE COMMANDE*\n\n`;
      message += `Commande: #${orderNumber}\n`;
      message += `Client: ${customerName}\n`;
      message += `Téléphone: ${customerPhone}\n`;
      if (company) message += `Entreprise: ${company}\n`;
      message += `\n*Articles:*\n`;
      items?.forEach(item => {
        message += `• ${item.name}${item.quantity ? ` (x${item.quantity})` : ''}\n`;
      });
      if (total) message += `\n💰 Total: ${total} MAD`;
      break;

    case 'quote':
      message = `💬 *NOUVELLE DEMANDE DE DEVIS*\n\n`;
      message += `Client: ${customerName}\n`;
      message += `Téléphone: ${customerPhone}\n`;
      if (company) message += `Entreprise: ${company}\n`;
      if (items && items.length > 0) {
        message += `\n*Produits:*\n`;
        items.forEach(item => {
          message += `• ${item.name}\n`;
        });
      }
      break;

    case 'training_quote':
      message = `🎓 *NOUVELLE DEMANDE DE FORMATION*\n\n`;
      message += `Formation: ${trainingCourse || 'Non spécifiée'}\n`;
      message += `Entreprise: ${company || 'N/A'}\n`;
      message += `Contact: ${customerName}\n`;
      message += `Téléphone: ${customerPhone}\n`;
      break;
  }

  message += `\n---\nNotification HSE Bridge`;

  return message;
}

/**
 * Send complete notification (Email + WhatsApp)
 */
export async function sendNotification(data: NotificationData): Promise<{
  emailSent: boolean;
  whatsappLink: string;
}> {
  // Send to customer
  if (data.customerEmail) {
    const customerHtml = buildEmailTemplate(data, false);
    await sendEmail({
      to: data.customerEmail,
      subject: data.type === 'order'
        ? `Confirmation de commande #${data.orderNumber}`
        : data.type === 'quote'
        ? 'Demande de devis reçue'
        : data.type === 'training_quote'
        ? 'Demande de formation reçue'
        : 'Message reçu',
      html: customerHtml,
    });
  }

  // Send to admin
  const adminHtml = buildEmailTemplate(data, true);
  const emailSent = await sendEmail({
    to: ADMIN_EMAIL,
    subject: data.type === 'order'
      ? `🛒 Nouvelle commande #${data.orderNumber}`
      : data.type === 'quote'
      ? '💬 Nouvelle demande de devis'
      : data.type === 'training_quote'
      ? '🎓 Nouvelle demande de formation'
      : '📧 Nouveau message',
    html: adminHtml,
  });

  // Prepare WhatsApp notification
  const whatsappMessage = buildWhatsAppMessage(data);
  const whatsappLink = await sendWhatsAppNotification(whatsappMessage);

  return {
    emailSent,
    whatsappLink,
  };
}
