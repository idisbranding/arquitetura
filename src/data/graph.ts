export type EdgeKind = 'external' | 'inter';

export type NodeId =
  | 'LC'
  | 'SOC'
  | 'GUARD'
  | 'CAP'
  | 'LAB'
  | 'TECH'
  | 'NET'
  | 'EXT';

export type ModalSelection =
  | { kind: 'node'; id: NodeId }
  | { kind: 'dept'; nodeId: NodeId; deptId: string };

export interface LevelStyle {
  fill: string;
  subFill: string;
  border: string;
  subBorder: string;
  text: string;
  subText: string;
  kicker: string;
  accent: string;
}

export const LEVEL_COLORS: Record<'dark' | 'light', Record<number, LevelStyle>> = {
  dark: {
    0: {
      fill: '#3A2E14',
      subFill: '#281F0D',
      border: '#9C8043',
      subBorder: '#7D6534',
      text: '#FAF8F4',
      subText: 'rgba(250, 248, 244, 0.90)',
      kicker: '#E8D49E',
      accent: '#C4A863',
    },
    1: {
      fill: '#243B59',
      subFill: '#18283E',
      border: '#3F5D85',
      subBorder: '#30496A',
      text: '#F5F7FA',
      subText: '#DCE3EE',
      kicker: '#9CB8DB',
      accent: '#7D9EC8',
    },
    2: {
      fill: '#44305F',
      subFill: '#2E2042',
      border: '#684E8B',
      subBorder: '#503C6D',
      text: '#F7F5FA',
      subText: '#E2DBEE',
      kicker: '#BFAADC',
      accent: '#A48CC7',
    },
    3: {
      fill: '#24534F',
      subFill: '#183835',
      border: '#3B7872',
      subBorder: '#2D605B',
      text: '#F3F8F7',
      subText: '#D6E7E5',
      kicker: '#8CC4BE',
      accent: '#6EACA6',
    },
    4: {
      fill: '#35383D',
      subFill: '#23262A',
      border: '#52575F',
      subBorder: '#41454C',
      text: '#F3F4F6',
      subText: '#D4D7DC',
      kicker: '#B4B9C2',
      accent: '#9CA3AC',
    },
  },
  light: {
    0: {
      fill: '#3D3117',
      subFill: '#2B2210',
      border: '#8C733C',
      subBorder: '#6F5B2F',
      text: '#FAF8F4',
      subText: 'rgba(250, 248, 244, 0.92)',
      kicker: '#E8D49E',
      accent: '#5E4B23',
    },
    1: {
      fill: '#DEE6F0',
      subFill: '#CDD9E8',
      border: '#4E6B91',
      subBorder: '#6983A6',
      text: '#132133',
      subText: '#21354F',
      kicker: '#243B59',
      accent: '#243B59',
    },
    2: {
      fill: '#E7DFF2',
      subFill: '#D8CDE8',
      border: '#684E8B',
      subBorder: '#826BA3',
      text: '#221731',
      subText: '#332349',
      kicker: '#44305F',
      accent: '#44305F',
    },
    3: {
      fill: '#DCECE9',
      subFill: '#C8DFDB',
      border: '#3A706B',
      subBorder: '#578782',
      text: '#122927',
      subText: '#1F3F3C',
      kicker: '#24534F',
      accent: '#24534F',
    },
    4: {
      fill: '#E4E6E9',
      subFill: '#D5D8DC',
      border: '#646971',
      subBorder: '#81868F',
      text: '#1F2226',
      subText: '#30343A',
      kicker: '#35383D',
      accent: '#35383D',
    },
  },
};

export interface DepartmentBox {
  id: string;
  name: string;
  lines: string[];
  description: string;
  responsibilities: string[];
}

export interface GraphNode {
  id: NodeId;
  level: number;
  levelCode: string;
  levelLabel: string;
  category: string;
  title: string;
  shortTitle: string;
  subtitleLines: string[];
  departments?: DepartmentBox[];
  summary: string;
  mandates: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  emphasis: 'core' | 'primary' | 'ecosystem';
  allowedTiers?: MembershipTierId[];
}

export interface GraphBand {
  id: string;
  level: number;
  code: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  from: NodeId;
  to: NodeId;
  kind: EdgeKind;
  label: string;
  labelLines?: string[];
  labelPos?: Point;
  points: Point[];
  cornerRadius?: number;
  description: string;
}

export const CANVAS_W = 3520;
export const CANVAS_H = 1980;

export type MembershipTierId = 'lider' | 'agente' | 'membro' | 'associado';

export interface MembershipTier {
  id: MembershipTierId;
  label: string;
  ribbonWidth: number;
  fillStart: string;
  fillMid: string;
  fillEnd: string;
  border: string;
  text: string;
}

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: 'lider',
    label: 'LÍDER',
    ribbonWidth: 56,
    fillStart: '#7C632C',
    fillMid: '#B59449',
    fillEnd: '#896E32',
    border: '#F3E1A4',
    text: '#FFFDF5',
  },
  {
    id: 'agente',
    label: 'AGENTE',
    ribbonWidth: 66,
    fillStart: '#494F57',
    fillMid: '#78808B',
    fillEnd: '#525962',
    border: '#DCE2EA',
    text: '#FFFFFF',
  },
  {
    id: 'membro',
    label: 'MEMBRO',
    ribbonWidth: 68,
    fillStart: '#4E2F17',
    fillMid: '#80502A',
    fillEnd: '#58361B',
    border: '#CD9360',
    text: '#FFF5EB',
  },
  {
    id: 'associado',
    label: 'ASSOCIADO',
    ribbonWidth: 88,
    fillStart: '#050607',
    fillMid: '#121418',
    fillEnd: '#07080A',
    border: '#444852',
    text: '#D8DBE0',
  },
];

export const TIER_BY_ID: Record<MembershipTierId, MembershipTier> = Object.fromEntries(
  MEMBERSHIP_TIERS.map((t) => [t.id, t])
) as Record<MembershipTierId, MembershipTier>;

export const MERMAID_SOURCE = `flowchart TB
    LC["NÚCLEO DE LIDERANÇA"]

    subgraph L1["NÍVEL 1 — FUNDAMENTAL E ESTRATÉGICO"]
        direction LR
        SOC["ARMINIUS SOCIETY<br/>Doutrina e Filosofia<br/>Estudos Civilizacionais e Ideológicos"]
        GUARD["ARMINIUS GUARD<br/>Segurança Pessoal e Estratégica<br/>Segurança Digital e da Informação"]
    end

    subgraph L2["NÍVEL 2 — DESENVOLVIMENTO INSTITUCIONAL"]
        direction LR
        CAP["ARMINIUS CAPITAL<br/>Tesouraria e Finanças<br/>Capital e Recursos"]
        LAB["ARMINIUS LAB<br/>Direito Natural e Jurisprudência<br/>Pesquisa Política e Estratégia de Estado<br/>Contencioso Estratégico e Contrapoder Institucional"]
        TECH["ARMINIUS TECHNOLOGIES<br/>Indústria e Empreendedorismo<br/>Defesa e Soberania Militar<br/>Conflito Informacional"]
    end

    subgraph L3["NÍVEL 3 — COMUNIDADE E INTERFACE PÚBLICA"]
        NET["ARMINIUS NETWORK<br/>Filiação e Formação<br/>Cultura e Ação Social<br/>Comunicação e Publicações"]
    end

    subgraph L4["NÍVEL 4 — ECOSSISTEMA EXTERNO"]
        EXT["Políticos Associados • Empresas • Subsidiárias<br/>Sociedade Civil • Instituições Afiliadas"]
    end

    CAP -. "Investimento" .-> EXT
    TECH -. "Desenvolvimento empresarial" .-> EXT
    LAB -. "Cooperação jurídica e institucional" .-> EXT
    NET -. "Parcerias culturais e comunitárias" .-> EXT
    GUARD -. "Prestadores de segurança autorizados" .-> EXT

    TECH -. "Tecnologia de segurança interna" .-> GUARD
    TECH -. "Aplicações tecnológicas" .-> LAB
    TECH -. "Infraestrutura tecnológica" .-> NET
    SOC -. "Pesquisa doutrinária" .-> LAB
    SOC -. "Organização hierárquica e direcionamento criativo" .-> NET
    CAP -. "Financiamento" .-> GUARD
    CAP -. "Financiamento" .-> LAB
    CAP -. "Financiamento" .-> TECH
    CAP -. "Financiamento" .-> NET`;

export const GRAPH_BANDS: GraphBand[] = [
  {
    id: 'L1',
    level: 1,
    code: 'NÍVEL 1',
    title: 'FUNDAMENTAL E ESTRATÉGICO',
    x: 230,
    y: 248,
    w: 2200,
    h: 290,
  },
  {
    id: 'L2',
    level: 2,
    code: 'NÍVEL 2',
    title: 'DESENVOLVIMENTO INSTITUCIONAL',
    x: 230,
    y: 622,
    w: 2200,
    h: 334,
  },
  {
    id: 'L3',
    level: 3,
    code: 'NÍVEL 3',
    title: 'COMUNIDADE E INTERFACE PÚBLICA',
    x: 230,
    y: 1106,
    w: 2200,
    h: 290,
  },
  {
    id: 'L4',
    level: 4,
    code: 'NÍVEL 4',
    title: 'ECOSSISTEMA EXTERNO',
    x: 230,
    y: 1490,
    w: 2200,
    h: 198,
  },
];

export const GRAPH_NODES: GraphNode[] = [
  {
    id: 'LC',
    level: 0,
    levelCode: 'NÍVEL 0',
    levelLabel: 'Autoridade Central',
    category: 'Autoridade Central',
    title: 'NÚCLEO DE LIDERANÇA',
    shortTitle: 'Núcleo de Liderança',
    subtitleLines: ['Direção Estratégica · Governança · Continuidade Institucional'],
    summary:
      'Autoridade central da Arminius. Define a direção estratégica, coordena as unidades, supervisiona a governança e administra a continuidade institucional.',
    mandates: [
      'Direção estratégica.',
      'Governança e supervisão institucional.',
      'Nomeação de lideranças.',
      'Alocação de recursos.',
      'Aprovação de projetos e parcerias estratégicas.',
      'Continuidade e sucessão.',
    ],
    x: 940,
    y: 78,
    w: 780,
    h: 128,
    emphasis: 'core',
    allowedTiers: ['lider'],
  },
  {
    id: 'SOC',
    level: 1,
    levelCode: 'NÍVEL 1',
    levelLabel: 'Fundamental e Estratégico',
    category: 'Unidade Doutrinária',
    title: 'ARMINIUS SOCIETY',
    shortTitle: 'Arminius Society',
    subtitleLines: [
      'Doutrina e Filosofia',
      'Estudos Civilizacionais e Ideológicos',
    ],
    departments: [
      {
        id: 'soc-1',
        name: 'Doutrina e Filosofia',
        lines: ['Doutrina e Filosofia'],
        description:
          'Desenvolvimento da doutrina original, dos princípios fundamentais, da filosofia institucional e das concepções sobre natureza humana, agência, virtude, autoridade e ordem social.',
        responsibilities: [
          'Formulação e sistematização da doutrina original e dos princípios fundadores.',
          'Elaboração de tratados filosóficos sobre natureza humana, agência e virtude.',
          'Definição conceitual de autoridade, legitimidade e ordem social.',
          'Preservação da coerência doutrinária entre as unidades da Arminius.',
        ],
      },
      {
        id: 'soc-2',
        name: 'Estudos Civilizacionais e Ideológicos',
        lines: ['Estudos Civilizacionais e Ideológicos'],
        description:
          'Pesquisa comparativa sobre civilizações, tradições históricas, religiões, movimentos filosóficos, ideologias e processos de continuidade cultural.',
        responsibilities: [
          'Análise comparativa de civilizações, instituições e ciclos históricos.',
          'Estudo crítico de tradições religiosas, correntes filosóficas e ideologias.',
          'Pesquisa sobre memória coletiva e mecanismos de continuidade cultural.',
          'Produção de subsídios analíticos e doutrinários para o Arminius Lab.',
        ],
      },
    ],
    summary:
      'Desenvolve, sistematiza e preserva os fundamentos filosóficos, doutrinários e civilizacionais da Arminius.',
    mandates: [
      'Formulação e preservação dos fundamentos filosóficos e doutrinários.',
      'Pesquisa comparativa sobre civilizações, história e ideologias.',
      'Apoio conceitual e doutrinário às demais unidades institucionais.',
      'Cooperação acadêmica e parcerias seletivas de pesquisa.',
    ],
    x: 290,
    y: 342,
    w: 960,
    h: 164,
    emphasis: 'primary',
    allowedTiers: ['lider'],
  },
  {
    id: 'GUARD',
    level: 1,
    levelCode: 'NÍVEL 1',
    levelLabel: 'Fundamental e Estratégico',
    category: 'Unidade de Segurança e Resiliência',
    title: 'ARMINIUS GUARD',
    shortTitle: 'Arminius Guard',
    subtitleLines: [
      'Segurança Pessoal e Estratégica',
      'Segurança Digital e da Informação',
    ],
    departments: [
      {
        id: 'guard-1',
        name: 'Segurança Pessoal e Estratégica',
        lines: ['Segurança Pessoal e Estratégica'],
        description:
          'Planejamento de proteção de pessoas, instalações e eventos; avaliação de riscos; preparação para emergências e continuidade institucional.',
        responsibilities: [
          'Protocolos de proteção de lideranças, colaboradores, instalações e eventos.',
          'Mapeamento contínuo de ameaças e avaliação de riscos estratégicos.',
          'Planos de contingência, resposta a emergências e evacuação.',
          'Preservação da continuidade operacional e institucional em cenários críticos.',
        ],
      },
      {
        id: 'guard-2',
        name: 'Segurança Digital e da Informação',
        lines: ['Segurança Digital e da Informação'],
        description:
          'Proteção de sistemas, dispositivos, contas, comunicações e informações institucionais; prevenção de incidentes e gestão de segurança digital.',
        responsibilities: [
          'Defesa de redes, sistemas, dispositivos e contas institucionais.',
          'Criptografia e proteção da integridade das comunicações e acervos.',
          'Prevenção, detecção e resposta coordenada a incidentes digitais.',
          'Definição de políticas de segurança da informação e governança de acesso.',
        ],
      },
    ],
    summary:
      'Protege a integridade física, digital e institucional da Arminius, desenvolvendo padrões de segurança, prevenção de riscos e continuidade operacional.',
    mandates: [
      'Estabelecimento de padrões de segurança física, digital e operacional.',
      'Gestão preventiva de riscos e resposta a incidentes críticos.',
      'Integração de tecnologias soberanas de segurança interna.',
      'Coordenação e supervisão de prestadores de segurança externos autorizados.',
    ],
    x: 1410,
    y: 342,
    w: 960,
    h: 164,
    emphasis: 'primary',
    allowedTiers: ['lider', 'agente'],
  },
  {
    id: 'CAP',
    level: 2,
    levelCode: 'NÍVEL 2',
    levelLabel: 'Desenvolvimento Institucional',
    category: 'Unidade Financeira e de Recursos',
    title: 'ARMINIUS CAPITAL',
    shortTitle: 'Arminius Capital',
    subtitleLines: ['Tesouraria e Finanças', 'Capital e Recursos'],
    departments: [
      {
        id: 'cap-1',
        name: 'Tesouraria e Finanças',
        lines: ['Tesouraria e Finanças'],
        description:
          'Gestão financeira, contabilidade, planejamento orçamentário, fluxo de caixa, reservas, controles e prestação de contas.',
        responsibilities: [
          'Gestão diária de tesouraria, liquidez e fluxo de caixa institucional.',
          'Planejamento orçamentário, consolidação contábil e auditoria interna.',
          'Administração de reservas financeiras e controles de conformidade.',
          'Elaboração de relatórios financeiros e prestação de contas à liderança.',
        ],
      },
      {
        id: 'cap-2',
        name: 'Capital e Recursos',
        lines: ['Capital e Recursos'],
        description:
          'Formação e alocação de capital, estruturação de investimentos, gestão de ativos estratégicos e desenvolvimento de fontes sustentáveis de financiamento.',
        responsibilities: [
          'Captação, preservação e alocação disciplinada de capital de longo prazo.',
          'Estruturação de investimentos e participações em empreendimentos alinhados.',
          'Gestão e diversificação da carteira de ativos estratégicos.',
          'Financiamento das operações de Guard, Lab, Technologies e Network.',
        ],
      },
    ],
    summary:
      'Desenvolve a sustentabilidade financeira da Arminius por meio da gestão de recursos, formação de capital, investimentos e desenvolvimento de ativos estratégicos.',
    mandates: [
      'Preservação da saúde financeira e transparência contábil.',
      'Formação de reservas e estruturação de investimentos estratégicos.',
      'Alocação de financiamento para as unidades institucionais.',
      'Desenvolvimento de ativos e parcerias financeiras no ecossistema externo.',
    ],
    x: 290,
    y: 716,
    w: 640,
    h: 212,
    emphasis: 'primary',
    allowedTiers: ['lider', 'agente', 'membro'],
  },
  {
    id: 'LAB',
    level: 2,
    levelCode: 'NÍVEL 2',
    levelLabel: 'Desenvolvimento Institucional',
    category: 'Unidade Político-Jurídica',
    title: 'ARMINIUS LAB',
    shortTitle: 'Arminius Lab',
    subtitleLines: [
      'Direito Natural e Jurisprudência',
      'Pesquisa Política e Estratégia de Estado',
      'Contencioso Estratégico e Contrapoder Institucional',
    ],
    departments: [
      {
        id: 'lab-1',
        name: 'Direito Natural e Jurisprudência',
        lines: ['Direito Natural', 'e Jurisprudência'],
        description:
          'Estudo e formulação de fundamentos jurídicos baseados no direito natural, filosofia do direito, tradição constitucional e desenvolvimento jurisprudencial.',
        responsibilities: [
          'Pesquisa aprofundada sobre direito natural e filosofia jurídica clássica.',
          'Análise de tradição constitucional e princípios de legitimidade normativa.',
          'Elaboração de pareceres teóricos e marcos conceituais jurisprudenciais.',
          'Tradução da doutrina da Society em critérios jurídicos aplicáveis.',
        ],
      },
      {
        id: 'lab-2',
        name: 'Pesquisa Política e Estratégia de Estado',
        lines: ['Pesquisa Política', 'e Estratégia', 'de Estado'],
        description:
          'Análise de instituições políticas, políticas públicas, governança, geopolítica, administração estatal e cenários estratégicos de médio e longo prazo.',
        responsibilities: [
          'Diagnóstico de estruturas políticas, regimes de governança e políticas públicas.',
          'Estudos de geopolítica, soberania e eficiência da administração estatal.',
          'Modelagem de cenários estratégicos de médio e longo prazo.',
          'Produção de relatórios técnicos e recomendações institucionais.',
        ],
      },
      {
        id: 'lab-3',
        name: 'Contencioso Estratégico e Contrapoder Institucional',
        lines: ['Contencioso', 'Estratégico e', 'Contrapoder', 'Institucional'],
        description:
          'Desenvolvimento de capacidade jurídico-política para contestar excessos de poder governamental, captura institucional e iniciativas de atores públicos e privados que ameacem direitos, liberdades civis e a autonomia da sociedade civil.',
        responsibilities: [
          'Litigância estratégica contra abusos de autoridade e excessos governamentais.',
          'Investigação jurídica e contestação de captura institucional e uso indevido de recursos públicos.',
          'Fiscalização e responsabilização de órgãos, ONGs e entidades com influência institucional.',
          'Defesa jurídica de direitos, liberdades civis e organizações da sociedade civil.',
          'Articulação de contraposição política, jurídica e institucional a agendas e iniciativas adversárias.',
        ],
      },
    ],
    summary:
      'Responsável pela pesquisa jurídica, desenvolvimento jurisprudencial, atuação jurídica e análise político-institucional da Arminius.',
    mandates: [
      'Desenvolvimento de fundamentos jurídicos e estudos jurisprudenciais.',
      'Análise de instituições, governança pública e cenários estratégicos.',
      'Consultoria, estruturação legal e atuação em contencioso estratégico.',
      'Cooperação jurídica e institucional com entidades externas.',
    ],
    x: 1010,
    y: 716,
    w: 640,
    h: 212,
    emphasis: 'primary',
    allowedTiers: ['lider', 'agente', 'membro'],
  },
  {
    id: 'TECH',
    level: 2,
    levelCode: 'NÍVEL 2',
    levelLabel: 'Desenvolvimento Institucional',
    category: 'Unidade de Inovação e Defesa',
    title: 'ARMINIUS TECHNOLOGIES',
    shortTitle: 'Arminius Technologies',
    subtitleLines: [
      'Indústria e Empreendedorismo',
      'Defesa e Soberania Militar',
      'Conflito Informacional',
    ],
    departments: [
      {
        id: 'tech-1',
        name: 'Indústria e Empreendedorismo',
        lines: ['Indústria e', 'Empreendedorismo'],
        description:
          'Desenvolvimento de projetos industriais, engenharia aplicada, manufatura, prototipagem e estruturação de empreendimentos tecnológicos sustentáveis.',
        responsibilities: [
          'Concepção de projetos de engenharia aplicada e infraestrutura produtiva.',
          'Prototipagem, validação técnica e desenvolvimento industrial.',
          'Incubação e estruturação de empreendimentos tecnológicos.',
          'Articulação de cadeias de fornecimento e desenvolvimento empresarial externo.',
        ],
      },
      {
        id: 'tech-2',
        name: 'Defesa e Soberania Militar',
        lines: ['Defesa e Soberania', 'Militar'],
        description:
          'Desenvolvimento de capacidades autônomas de defesa e proteção por meio de investimento tecnológico, formação especializada, desenvolvimento industrial e participação no setor privado de segurança e defesa.',
        responsibilities: [
          'Investimento, incubação e participação societária em startups early stage de tecnologia de defesa.',
          'Desenvolvimento de tecnologias militares, infraestrutura e capacidades próprias de proteção.',
          'Formação especializada em defesa, segurança, proteção e tiro, em ambientes legalmente autorizados.',
          'Cooperação com clubes de tiro, entidades de formação e instituições do setor de defesa.',
          'Desenvolvimento de estruturas profissionais de segurança privada e proteção especializada.',
          'Estudo e cooperação em modelos de reserva, defesa territorial e forças auxiliares legalmente constituídas e autorizadas.',
        ],
      },
      {
        id: 'tech-3',
        name: 'Conflito Informacional',
        lines: ['Conflito', 'Informacional'],
        description:
          'Desenvolvimento de capacidades de inteligência informacional, análise estratégica e atuação no ambiente cognitivo, integrando inteligência artificial, tecnologias digitais e compreensão dos processos de influência, percepção e formação de opinião.',
        responsibilities: [
          'Inteligência de fontes abertas (OSINT), monitoramento de ambientes informacionais e análise de atores e redes.',
          'Desenvolvimento de IA, sistemas de inteligência, análise de dados e tecnologias cognitivas.',
          'Pesquisa sobre guerra de quinta geração, operações de influência, disputa narrativa e competição informacional.',
          'Desenvolvimento de capacidades de comunicação estratégica, defesa cognitiva e identificação de campanhas de manipulação.',
          'Proteção da integridade informacional e da infraestrutura digital.',
          'Desenvolvimento de plataformas próprias de inteligência, análise e apoio à decisão.',
        ],
      },
    ],
    summary:
      'Responsável pelo desenvolvimento tecnológico, industrial, de engenharia e de capacidades legítimas de defesa da Arminius.',
    mandates: [
      'Engenharia aplicada, projetos industriais e empreendedorismo tecnológico.',
      'Pesquisa estratégica em defesa e infraestrutura crítica no marco legal.',
      'Desenvolvimento de software, sistemas inteligentes e infraestrutura digital.',
      'Suporte tecnológico contínuo a Guard, Lab e Network.',
    ],
    x: 1730,
    y: 716,
    w: 640,
    h: 212,
    emphasis: 'primary',
    allowedTiers: ['lider', 'agente'],
  },
  {
    id: 'NET',
    level: 3,
    levelCode: 'NÍVEL 3',
    levelLabel: 'Comunidade e Interface Pública',
    category: 'Unidade de Comunidade e Cultura',
    title: 'ARMINIUS NETWORK',
    shortTitle: 'Arminius Network',
    subtitleLines: [
      'Filiação e Formação',
      'Cultura e Ação Social',
      'Comunicação e Publicações',
    ],
    departments: [
      {
        id: 'net-1',
        name: 'Filiação e Formação',
        lines: ['Filiação e Formação'],
        description:
          'Integração, acolhimento e desenvolvimento contínuo de membros por meio de programas formativos, grupos de estudo e trilhas de capacitação institucional.',
        responsibilities: [
          'Gestão de processos de ingresso, integração e acompanhamento de membros.',
          'Estruturação de cursos, seminários e programas de formação contínua.',
          'Organização de grupos de estudo e capacitação de lideranças.',
          'Fortalecimento da coesão e dos padrões éticos da comunidade.',
        ],
      },
      {
        id: 'net-2',
        name: 'Cultura e Ação Social',
        lines: ['Cultura e Ação Social'],
        description:
          'Fomento a iniciativas culturais, investimento e promoção de arte e arquitetura, eventos comunitários, preservação de tradições cívicas e projetos sociais de impacto local e institucional.',
        responsibilities: [
          'Curadoria e realização de eventos culturais, encontros e conferências.',
          'Apoio a projetos de ação social, solidariedade e desenvolvimento cívico.',
          'Preservação e difusão de expressões culturais e patrimoniais.',
          'Construção de parcerias culturais e comunitárias no ecossistema externo.',
        ],
      },
      {
        id: 'net-3',
        name: 'Comunicação e Publicações',
        lines: ['Comunicação e Publicações'],
        description:
          'Gestão da comunicação institucional, produção editorial, periódicos, obras de referência e presença pública coordenada da Arminius.',
        responsibilities: [
          'Direção editorial de publicações, livros, ensaios e periódicos.',
          'Coordenação da comunicação pública e da identidade institucional.',
          'Produção e curadoria de conteúdo multimídia e informativo.',
          'Relacionamento com veículos, leitores e canais de difusão.',
        ],
      },
    ],
    summary:
      'Responsável pelo desenvolvimento da comunidade institucional, formação de membros, iniciativas culturais e comunicação pública.',
    mandates: [
      'Integração e formação contínua dos membros da comunidade.',
      'Promoção de iniciativas culturais, cívicas e de ação social.',
      'Edição de publicações e coordenação da comunicação pública.',
      'Articulação de parcerias comunitárias e culturais externas.',
    ],
    x: 810,
    y: 1200,
    w: 1040,
    h: 164,
    emphasis: 'primary',
    allowedTiers: ['lider', 'agente', 'membro', 'associado'],
  },
  {
    id: 'EXT',
    level: 4,
    levelCode: 'NÍVEL 4',
    levelLabel: 'Ecossistema Externo',
    category: 'Extensão Institucional e Empresarial',
    title: 'ECOSSISTEMA EXTERNO',
    shortTitle: 'Ecossistema Externo',
    subtitleLines: [
      'Políticos Associados  •  Empresas  •  Subsidiárias  •  Sociedade Civil  •  Instituições Afiliadas',
    ],
    departments: [
      {
        id: 'ext-1',
        name: 'Políticos Associados',
        lines: ['Políticos Associados'],
        description:
          'Mandatos, representantes eleitos e lideranças políticas independentes que mantêm diálogo, afinidade programática ou cooperação institucional com a Arminius.',
        responsibilities: [
          'Diálogo institucional e interlocução sobre políticas públicas e legislação.',
          'Convergência programática em pautas de soberania, liberdades civis e governança.',
          'Atuação autônoma sem subordinação hierárquica às unidades internas.',
          'Cooperação técnica com pesquisas e pareceres produzidos pelo Arminius Lab.',
        ],
      },
      {
        id: 'ext-2',
        name: 'Empresas',
        lines: ['Empresas'],
        description:
          'Sociedades comerciais e negócios independentes conectados à Arminius por investimento, participação societária ou cooperação empresarial.',
        responsibilities: [
          'Execução de atividades econômicas e prestação de serviços no mercado.',
          'Geração de valor sustentável e autonomia financeira operacional.',
          'Desenvolvimento conjunto de projetos industriais e tecnológicos.',
          'Relação contratual e societária transparente com a Arminius Capital.',
        ],
      },
      {
        id: 'ext-3',
        name: 'Subsidiárias',
        lines: ['Subsidiárias'],
        description:
          'Entidades jurídicas controladas ou participadas constituídas para operar projetos, ativos ou verticais específicas de forma estruturada.',
        responsibilities: [
          'Operação segregada de ativos, propriedades ou iniciativas estratégicas.',
          'Gestão de risco jurídico e contábil por vertical de atuação.',
          'Implementação de diretrizes aprovadas na governança societária.',
          'Prestação periódica de resultados e conformidade regulatória.',
        ],
      },
      {
        id: 'ext-4',
        name: 'Sociedade Civil',
        lines: ['Sociedade Civil'],
        description:
          'Organizações cívicas, associações comunitárias, grupos independentes e iniciativas cidadãs conectadas à Arminius por cooperação e interesses comuns.',
        responsibilities: [
          'Articulação de iniciativas cívicas, culturais e comunitárias autônomas.',
          'Mobilização social e defesa da autonomia da sociedade civil.',
          'Intercâmbio de conhecimento, experiências e projetos de impacto local.',
          'Cooperação com programas da Arminius Network e do Arminius Lab.',
        ],
      },
      {
        id: 'ext-5',
        name: 'Instituições Afiliadas',
        lines: ['Instituições Afiliadas'],
        description:
          'Fundações, associações, institutos e entidades autônomas que mantêm vínculo de afinidade, cooperação institucional ou colaboração programática.',
        responsibilities: [
          'Realização de programas conjuntos de pesquisa, cultura ou educação.',
          'Amplificação de pautas institucionais de interesse mútuo.',
          'Preservação da independência jurídica e estatutária de cada entidade.',
          'Diálogo permanente com as unidades internas correspondentes.',
        ],
      },
    ],
    summary:
      'Estruturas jurídicas, comerciais e institucionais externas conectadas à Arminius por propriedade, investimento, cooperação ou parceria. Não constitui uma unidade interna subordinada a qualquer wing, representando a extensão institucional e empresarial da Arminius.',
    mandates: [
      'Articulação autônoma de políticos associados, empresas e subsidiárias.',
      'Cooperação com organizações e iniciativas da sociedade civil.',
      'Cooperação programática com instituições afiliadas independentes.',
      'Extensão da presença institucional sem vínculo de subordinação interna.',
    ],
    x: 290,
    y: 1554,
    w: 2080,
    h: 102,
    emphasis: 'ecosystem',
  },
];

export const GRAPH_EDGES: GraphEdge[] = [
  // Cooperação Entre Unidades (Tracejado dourado)
  {
    id: 'SOC-LAB',
    from: 'SOC',
    to: 'LAB',
    kind: 'inter',
    label: 'Pesquisa doutrinária',
    labelLines: ['Pesquisa', 'doutrinária'],
    labelPos: { x: 1150, y: 552 },
    points: [
      { x: 1150, y: 506 },
      { x: 1150, y: 716 },
    ],
    cornerRadius: 0,
    description:
      'Fundamentos filosóficos e civilizacionais que orientam a jurisprudência e a análise política do Arminius Lab.',
  },
  {
    id: 'CAP-GUARD',
    from: 'CAP',
    to: 'GUARD',
    kind: 'inter',
    label: 'Financiamento',
    labelLines: ['Financiamento'],
    labelPos: { x: 1390, y: 600 },
    points: [
      { x: 830, y: 716 },
      { x: 830, y: 600 },
      { x: 1550, y: 600 },
      { x: 1550, y: 506 },
    ],
    cornerRadius: 10,
    description:
      'Alocação de capital e financiamento contínuo das operações de proteção e resiliência da Arminius Guard.',
  },
  {
    id: 'TECH-GUARD',
    from: 'TECH',
    to: 'GUARD',
    kind: 'inter',
    label: 'Tecnologia de segurança interna',
    labelLines: ['Tecnologia de', 'segurança interna'],
    labelPos: { x: 2210, y: 590 },
    points: [
      { x: 2210, y: 716 },
      { x: 2210, y: 506 },
    ],
    cornerRadius: 0,
    description:
      'Soluções digitais, defensivas e de proteção soberana desenvolvidas para reforçar a segurança interna.',
  },
  {
    id: 'CAP-LAB',
    from: 'CAP',
    to: 'LAB',
    kind: 'inter',
    label: 'Financiamento',
    labelLines: ['Financiamento'],
    labelPos: { x: 1020, y: 974 },
    points: [
      { x: 790, y: 928 },
      { x: 790, y: 974 },
      { x: 1150, y: 974 },
      { x: 1150, y: 928 },
    ],
    cornerRadius: 10,
    description:
      'Financiamento institucional que sustenta a pesquisa jurídica, política e o contencioso do Arminius Lab.',
  },
  {
    id: 'TECH-LAB',
    from: 'TECH',
    to: 'LAB',
    kind: 'inter',
    label: 'Aplicações tecnológicas',
    labelLines: ['Aplicações', 'tecnológicas'],
    labelPos: { x: 1680, y: 974 },
    points: [
      { x: 1850, y: 928 },
      { x: 1850, y: 974 },
      { x: 1510, y: 974 },
      { x: 1510, y: 928 },
    ],
    cornerRadius: 10,
    description:
      'Aplicações tecnológicas e sistemas de apoio à pesquisa jurídica, política e contencioso do Arminius Lab.',
  },
  {
    id: 'CAP-TECH',
    from: 'CAP',
    to: 'TECH',
    kind: 'inter',
    label: 'Financiamento',
    labelLines: ['Financiamento'],
    labelPos: { x: 1330, y: 1024 },
    points: [
      { x: 670, y: 928 },
      { x: 670, y: 1024 },
      { x: 1990, y: 1024 },
      { x: 1990, y: 928 },
    ],
    cornerRadius: 10,
    description:
      'Alocação de capital e financiamento de tesouraria para iniciativas industriais e de tecnologia soberana.',
  },
  {
    id: 'CAP-NET',
    from: 'CAP',
    to: 'NET',
    kind: 'inter',
    label: 'Financiamento',
    labelLines: ['Financiamento'],
    labelPos: { x: 890, y: 1142 },
    points: [
      { x: 890, y: 928 },
      { x: 890, y: 1200 },
    ],
    cornerRadius: 0,
    description:
      'Financiamento das operações comunitárias, formação, cultura e publicações da Arminius Network.',
  },
  {
    id: 'TECH-NET',
    from: 'TECH',
    to: 'NET',
    kind: 'inter',
    label: 'Infraestrutura tecnológica',
    labelLines: ['Infraestrutura', 'tecnológica'],
    labelPos: { x: 1770, y: 1142 },
    points: [
      { x: 1770, y: 928 },
      { x: 1770, y: 1200 },
    ],
    cornerRadius: 0,
    description:
      'Infraestrutura digital, plataformas de comunicação e suporte técnico fornecidos à Arminius Network.',
  },

  {
    id: 'SOC-NET',
    from: 'SOC',
    to: 'NET',
    kind: 'inter',
    label: 'Organização hierárquica e direcionamento criativo',
    labelLines: ['Organização hierárquica', 'e direcionamento criativo'],
    labelPos: { x: 520, y: 1282 },
    points: [
      { x: 290, y: 424 },
      { x: 78, y: 424 },
      { x: 78, y: 1282 },
      { x: 810, y: 1282 },
    ],
    cornerRadius: 12,
    description:
      'Organização hierárquica e direcionamento criativo da Arminius Society para as iniciativas culturais, formativas e editoriais da Arminius Network.',
  },
  // Interfaces com o Ecossistema Externo (Tracejado cinza)
  {
    id: 'CAP-EXT',
    from: 'CAP',
    to: 'EXT',
    kind: 'external',
    label: 'Investimento',
    labelLines: ['Investimento'],
    labelPos: { x: 162, y: 1442 },
    points: [
      { x: 290, y: 822 },
      { x: 162, y: 822 },
      { x: 162, y: 1588 },
      { x: 290, y: 1588 },
    ],
    cornerRadius: 12,
    description:
      'Alocação estratégica de capital em empresas operacionais, subsidiárias e participações.',
  },
  {
    id: 'NET-EXT',
    from: 'NET',
    to: 'EXT',
    kind: 'external',
    label: 'Parcerias culturais e comunitárias',
    labelLines: ['Parcerias culturais e comunitárias'],
    labelPos: { x: 1330, y: 1444 },
    points: [
      { x: 1330, y: 1364 },
      { x: 1330, y: 1554 },
    ],
    cornerRadius: 0,
    description:
      'Alianças com organizações culturais, entidades cívicas, editoras e instituições comunitárias.',
  },
  {
    id: 'LAB-EXT',
    from: 'LAB',
    to: 'EXT',
    kind: 'external',
    label: 'Cooperação jurídica e institucional',
    labelLines: ['Cooperação jurídica', 'e institucional'],
    labelPos: { x: 1970, y: 1282 },
    points: [
      { x: 1450, y: 928 },
      { x: 1450, y: 1068 },
      { x: 1970, y: 1068 },
      { x: 1970, y: 1554 },
    ],
    cornerRadius: 12,
    description:
      'Coordenação jurídica externa, cooperação institucional e iniciativas legais conjuntas.',
  },
  {
    id: 'TECH-EXT',
    from: 'TECH',
    to: 'EXT',
    kind: 'external',
    label: 'Desenvolvimento empresarial',
    labelLines: ['Desenvolvimento', 'empresarial'],
    labelPos: { x: 2210, y: 1282 },
    points: [
      { x: 2210, y: 928 },
      { x: 2210, y: 1554 },
    ],
    cornerRadius: 0,
    description:
      'Empresas derivadas, subsidiárias industriais e parcerias empresariais estratégicas.',
  },
  {
    id: 'GUARD-EXT',
    from: 'GUARD',
    to: 'EXT',
    kind: 'external',
    label: 'Prestadores de segurança autorizados',
    labelLines: ['Prestadores de', 'segurança', 'autorizados'],
    labelPos: { x: 2522, y: 1020 },
    points: [
      { x: 2370, y: 424 },
      { x: 2522, y: 424 },
      { x: 2522, y: 1605 },
      { x: 2370, y: 1605 },
    ],
    cornerRadius: 12,
    description:
      'Especialistas externos verificados e prestadores de serviços de proteção sob supervisão da Arminius Guard.',
  },
];

export const NODE_BY_ID: Record<NodeId, GraphNode> = Object.fromEntries(
  GRAPH_NODES.map((n) => [n.id, n])
) as Record<NodeId, GraphNode>;

/**
 * Converts an orthogonal polyline into a crisp SVG path string with rounded corners.
 */
export function buildRoundedOrthogonalPath(points: Point[], radius = 10): string {
  if (points.length < 2) return '';
  if (points.length === 2 || radius <= 0) {
    return points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
      .join(' ');
  }

  const segments: string[] = [`M ${points[0].x} ${points[0].y}`];

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const len1 = Math.hypot(v1x, v1y);

    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len2 = Math.hypot(v2x, v2y);

    const r = Math.min(radius, len1 / 2, len2 / 2);

    if (r <= 0.5 || (v1x === 0 && v1y === 0) || (v2x === 0 && v2y === 0)) {
      segments.push(`L ${curr.x} ${curr.y}`);
      continue;
    }

    const startX = curr.x - (v1x / len1) * r;
    const startY = curr.y - (v1y / len1) * r;
    const endX = curr.x + (v2x / len2) * r;
    const endY = curr.y + (v2y / len2) * r;

    segments.push(`L ${startX.toFixed(2)} ${startY.toFixed(2)}`);
    segments.push(`Q ${curr.x} ${curr.y} ${endX.toFixed(2)} ${endY.toFixed(2)}`);
  }

  const last = points[points.length - 1];
  segments.push(`L ${last.x} ${last.y}`);
  return segments.join(' ');
}
