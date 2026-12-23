import whatsappWeb from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';

const { Client, LocalAuth } = whatsappWeb;

export function createWhatsAppClient({
  sessionPath,
  onMessage,
  logger = console,
  qrDisplay = qrcode,
  ClientClass = Client,
  AuthStrategyClass = LocalAuth,
}) {
  const client = new ClientClass({
    authStrategy: new AuthStrategyClass({ dataPath: sessionPath }),
    puppeteer: {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  client.on('qr', (qr) => {
    logger.log('Escaneie o QR code abaixo com o WhatsApp da conta autorizada:');
    qrDisplay.generate(qr, { small: true });
  });

  client.on('authenticated', () => {
    logger.log('Sessão do WhatsApp autenticada.');
  });

  client.on('ready', () => {
    logger.log('Cliente WhatsApp pronto.');
  });

  client.on('auth_failure', (message) => {
    logger.error('Falha na autenticação do WhatsApp:', message);
  });

  client.on('disconnected', (reason) => {
    logger.error('Cliente WhatsApp desconectado:', reason);
  });

  if (typeof onMessage === 'function') {
    client.on('message_create', (message) => {
      Promise.resolve(onMessage(message)).catch((error) => {
        logger.error(
          `Falha ao processar mensagem do WhatsApp: ${error?.message ?? error}`,
        );
      });
    });
  }

  return client;
}
