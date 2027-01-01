// O que o site (src/) e as funções do servidor (api/) precisam saber da
// comunidade. É .js, e não .ts, porque as funções rodam direto no Node da
// Vercel, sem passar pelo build do Astro.
export const group = {
  name: 'AWS User Group Piracicaba',
  // E-mail público, mostrado no site.
  contactEmail: 'contato@awsugpiracicaba.com.br',
  // Conta de Gmail do grupo: envia o Mailing e recebe a cópia das propostas.
  mailingAccount: 'aws.ug.rmp@gmail.com',
  // Endereço público, usado nos links que saem por e-mail.
  url: 'https://awsugpiracicaba.vercel.app',
};
