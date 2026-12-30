// Tudo que muda de um User Group para o outro mora aqui (nome, e-mails e
// endereço ficam em group.js, porque o servidor também usa).
// Forkou o projeto para o seu grupo? Comece editando estes dois arquivos e
// trocando a logo em public/.
import { group } from './group.js';

export const site = {
  groupName: group.name,
  shortName: 'AWS UG Piracicaba',
  tagline: 'Comunidade de nuvem em Piracicaba e região.',

  // Usado em <title>, meta description e compartilhamento em redes sociais.
  description:
    'Comunidade AWS User Group Piracicaba: eventos, troca de conhecimento sobre nuvem e Call for Papers aberto para quem quer palestrar.',

  history: [
    'O AWS User Group Piracicaba nasceu da vontade de reunir quem trabalha ou estuda computação em nuvem na região para trocar experiência, aprender junto e fortalecer a comunidade tech local.',
    'Realizamos encontros periódicos com palestras técnicas, cases reais e espaço para quem está dando os primeiros passos na AWS. Todo mundo é bem-vindo — de quem nunca abriu o console até quem vive de arquitetura na nuvem.',
  ],

  social: {
    instagram: 'https://www.instagram.com/aws.ug.rmpira/',
    linkedin: 'https://www.linkedin.com/company/aws-ug-regiao-metropolitana-de-piracicaba',
  },

  // E-mail público, mostrado na seção de contato do site.
  contactEmail: group.contactEmail,

  // Conta de Gmail que o painel abre para enviar o Mailing (/admin/mailing).
  mailingAccount: group.mailingAccount,

  meetup: {
    // urlname do grupo no meetup.com (a parte final da URL do grupo).
    urlname: 'aws-ug-regiao-metropolitana-de-piracicaba',
    groupUrl: 'https://www.meetup.com/pt-br/aws-ug-regiao-metropolitana-de-piracicaba/',
    // Começo repetido nos títulos do Meetup. O banner de encontros passados tira
    // isto (e o "no/na/em" seguinte) para o nome do evento caber no celular.
    titlePrefix: 'AWS UG Região Metropolitana de Piracicaba',
  },
} as const;
