export interface FindingDefinition {
  id: string;
  label: string;
  subtitle: string;
  technicalTerm: string;
  diagnosticImpression: string;
  differentialDiagnosis?: string;
  isSurgery?: boolean;
  surgeryImpression?: string;
  measurementLabel?: string;
  measurementPlaceholder?: string;
  correlationTargetOrganId?: string;
  correlationTechnicalNote?: string;
}

export interface FindingCategory {
  id: string;
  title: string;
  findings: FindingDefinition[];
}

export interface OrganDefinition {
  id: string;
  name: string;
  reportTitle: string;
  iconName:
    | 'liver'
    | 'gallbladder'
    | 'pancreas'
    | 'kidneys'
    | 'spleen'
    | 'bladder'
    | 'aorta'
    | 'prostate'
    | 'notes'
    | 'thyroid'
    | 'uterus'
    | 'muscle'
    | 'vascular'
    | 'fetus'
    | 'layers';
  normalTechnicalDescription: string;
  categories: FindingCategory[];
}

export interface ExamModality {
  id: string;
  shortTitle: string;
  fullTitle: string;
  reportHeader: string;
  technicalDescription: string;
  organs: OrganDefinition[];
}

export interface OrganSelectionState {
  isNormal: boolean;
  selectedFindingIds: string[];
  findingMeasurements: Record<string, string>;
  organNotes: string;
}

export type ExamOrganStates = Record<string, OrganSelectionState>;

export const EXAM_MODALITIES: ExamModality[] = [
  {
    id: 'abdome_total',
    shortTitle: 'Abdome Total',
    fullTitle: 'Ultrassonografia de Abdome Total',
    reportHeader: 'Ultrassonografia de Abdome Total',
    technicalDescription:
      'Exame realizado com transdutor convexo multifrequencial (3,5 a 5,0 MHz) em modo B, complementado com estudo Doppler colorido quando indicado.',
    organs: [
      {
        id: 'figado',
        name: 'Fígado',
        reportTitle: 'Fígado',
        iconName: 'liver',
        normalTechnicalDescription:
          'apresenta forma, dimensões e contornos normais. O parênquima exibe ecotextura homogênea e ecogenicidade habitual, sem evidências de lesões focais. As veias hepáticas e os ramos portais intra-hepáticos apresentam calibre e trajeto preservados.',
        categories: [
          {
            id: 'difusas_figado',
            title: 'Alterações Difusas do Parênquima',
            findings: [
              {
                id: 'esteatose_leve',
                label: 'Esteatose Hepática Grau I (Leve)',
                subtitle: 'Aumento discreto da ecogenicidade cortical sem atenuação',
                technicalTerm:
                  'apresenta contornos regulares e dimensões conservadas, notando-se aumento difuso e discreto da ecogenicidade do parênquima quando comparado ao córtex renal direito, porém com adequada visualização dos vasos intra-hepáticos e do diafragma',
                diagnosticImpression: 'Infiltração gordurosa hepática (esteatose) de grau leve.',
                measurementLabel: 'Dimensão do lobo direito (opcional)',
                measurementPlaceholder: 'Ex: 14,5 cm',
              },
              {
                id: 'esteatose_moderada',
                label: 'Esteatose Hepática Grau II (Moderada)',
                subtitle: 'Aumento da ecogenicidade com atenuação posterior moderada',
                technicalTerm:
                  'apresenta contornos regulares e ecotextura homogênea, com ecogenicidade difusamente aumentada quando comparada ao córtex renal direito. Observa-se atenuação posterior moderada do feixe ultrassonográfico, dificultando parcialmente a visualização das estruturas profundas do lobo hepático direito e da loja pancreática. As veias hepáticas apresentam trajeto e calibre habituais, confluindo normalmente para a veia cava inferior',
                diagnosticImpression:
                  'Esteatose hepática difusa de grau moderado. Sugere-se correlação clínico-laboratorial.',
                correlationTargetOrganId: 'pancreas',
                correlationTechnicalNote:
                  'visualização parcialmente limitada pela interposição gasosa e pela atenuação acústica secundária ao aumento da ecogenicidade hepática',
                measurementLabel: 'Dimensão do lobo direito (opcional)',
                measurementPlaceholder: 'Ex: 15,8 cm',
              },
              {
                id: 'esteatose_acentuada',
                label: 'Esteatose Hepática Grau III (Acentuada)',
                subtitle: 'Acentuada atenuação do feixe acústico posterior',
                technicalTerm:
                  'exibe aumento difuso e acentuado da ecogenicidade parenquimatosa, determinando importante atenuação posterior do feixe sonográfico que limita a identificação das paredes dos vasos portais intra-hepáticos, das porções profundas do parênquima e do contorno diafragmático',
                diagnosticImpression:
                  'Esteatose hepática difusa de grau acentuado. Sugere-se correlação clínico-laboratorial.',
                correlationTargetOrganId: 'pancreas',
                correlationTechnicalNote:
                  'visualização parcialmente limitada pela atenuação acústica posterior decorrente do aumento acentuado da ecogenicidade hepática',
              },
              {
                id: 'hepatomegalia',
                label: 'Hepatomegalia',
                subtitle: 'Aumento das dimensões hepáticas com bordas arredondadas',
                technicalTerm:
                  'apresenta dimensões globalmente aumentadas, ultrapassando o rebordo costal direito, com bordas inferiores levemente rombas. As veias hepáticas e o tronco da veia porta exibem calibre e permeabilidade preservados',
                diagnosticImpression: 'Hepatomegalia.',
                measurementLabel: 'Medida longitudinal do lobo direito (opcional)',
                measurementPlaceholder: 'Ex: 17,2 cm',
              },
              {
                id: 'hepatopatia_cronica',
                label: 'Sinais de Hepatopatia Crônica',
                subtitle: 'Contornos serrilhados e ecotextura heterogênea',
                technicalTerm:
                  'apresenta contornos lobulados e finamente serrilhados, com redução relativa do lobo direito e hipertrofia compensatória do lobo caudado, associada a ecotextura difusamente heterogênea e grosseira',
                diagnosticImpression:
                  'Sinais ecográficos de hepatopatia parenquimatosa crônica.',
                differentialDiagnosis:
                  'Cirrose hepática de etiologia metabólica, viral ou alcoólica; fibrose hepática avançada.',
              },
            ],
          },
          {
            id: 'focais_figado',
            title: 'Lesões Focais',
            findings: [
              {
                id: 'cisto_hepatico',
                label: 'Cisto Simples Hepático',
                subtitle: 'Formação arredondada anecoica de paredes finas',
                technicalTerm:
                  'observa-se formação arredondada, bem delimitada, de conteúdo puramente anecoico e paredes imperceptíveis, apresentando reforço acústico posterior e ausência de fluxo ao estudo Doppler colorido',
                diagnosticImpression: 'Cisto simples hepático.',
                measurementLabel: 'Dimensões e segmento (opcional)',
                measurementPlaceholder: 'Ex: medindo 1,4 cm no segmento VII',
              },
              {
                id: 'nodulo_hiperecoico',
                label: 'Nódulo Hiperecogênico (Sugestivo de Hemangioma)',
                subtitle: 'Imagem nodular hiperecoica homogênea e bem delimitada',
                technicalTerm:
                  'nota-se imagem nodular sólida, hiperecogênica, homogênea, de contornos regulares e limites bem definidos, sem efeito de massa sobre as estruturas vasculares adjacentes',
                diagnosticImpression:
                  'Nódulo hepático hiperecogênico, de aspecto ecográfico sugestivo de hemangioma.',
                differentialDiagnosis:
                  'Hemangioma cavernoso típico; área de esteatose focal; hiperplasia nodular focal.',
                measurementLabel: 'Dimensões e localização (opcional)',
                measurementPlaceholder: 'Ex: medindo 1,8 x 1,5 cm no segmento VI',
              },
              {
                id: 'calcificacao_residual',
                label: 'Calcificação Granulomatosa Residual',
                subtitle: 'Foco puntiforme hiperecoico com sombra acústica',
                technicalTerm:
                  'identifica-se diminuto foco hiperecogênico puntiforme no parênquima, produtor de sombra acústica posterior, sem distorção arquitetural adjacente',
                diagnosticImpression: 'Calcificação hepática de aspecto residual (granuloma calcificado).',
                measurementLabel: 'Medida e segmento (opcional)',
                measurementPlaceholder: 'Ex: 0,4 cm no segmento V',
              },
            ],
          },
        ],
      },
      {
        id: 'vesicula',
        name: 'Vesícula Biliar',
        reportTitle: 'Vesícula Biliar e Vias Biliares',
        iconName: 'gallbladder',
        normalTechnicalDescription:
          'vesícula biliar normodistendida, de morfologia habitual, paredes finas e regulares. Conteúdo anecoico, sem evidências de imagens calculosas ou ecos em suspensão no seu interior. Vias biliares intra e extra-hepáticas de calibre preservado, sem sinais de dilatação.',
        categories: [
          {
            id: 'calculos_lama',
            title: 'Cálculos e Lama Biliar',
            findings: [
              {
                id: 'colelitiase',
                label: 'Colelitíase',
                subtitle: 'Presença de cálculos na vesícula biliar',
                technicalTerm:
                  'vesícula biliar apresentando em seu interior imagem(ns) hiperecogênica(s) produtora(s) de sombra acústica posterior definida, móvel(is) à mudança de decúbito. As vias biliares intra e extra-hepáticas mantêm calibre anatômico',
                diagnosticImpression: 'Colelitíase sem sinais ecográficos de colecistite aguda.',
                measurementLabel: 'Dimensão do(s) cálculo(s) (opcional)',
                measurementPlaceholder: 'Ex: cálculo único medindo 1,3 cm',
              },
              {
                id: 'lama_biliar',
                label: 'Lama Biliar',
                subtitle: 'Material particulado em suspensão',
                technicalTerm:
                  'observa-se conteúdo ecogênico amorfo depositado nas porções declives do lúmen vesicular, formando nível líquido-líquido de mobilidade lenta à mudança de decúbito e desprovido de sombra acústica posterior',
                diagnosticImpression: 'Bile espessa (lama biliar) no interior da vesícula biliar.',
              },
            ],
          },
          {
            id: 'alteracoes_parietais',
            title: 'Alterações Parietais',
            findings: [
              {
                id: 'colecistite',
                label: 'Colecistite',
                subtitle: 'Inflamação da vesícula biliar',
                technicalTerm:
                  'vesícula biliar hiperdistendida, exibindo espessamento parietal difuso e estratificado associado a fina lâmina líquida perivesicular e hiperemia parietal ao estudo Doppler colorido, com cálculos impactados na região infundibular',
                diagnosticImpression:
                  'Sinais ecográficos compatíveis com processo inflamatório vesicular agudo (colecistite aguda litiásica). Recomenda-se correlação clínica de urgência.',
                differentialDiagnosis:
                  'Colecistite aguda litiásica; colecistopatia edematosa secundária.',
              },
              {
                id: 'espessamento_parietal',
                label: 'Espessamento Parietal',
                subtitle: 'Aumento da espessura da parede vesicular',
                technicalTerm:
                  'apresenta espessamento difuso e regular de suas paredes, preservando a arquitetura trilaminar habitual, sem coleções perivesiculares associadas',
                diagnosticImpression: 'Espessamento parietal da vesícula biliar.',
                differentialDiagnosis:
                  'Estado pós-prandial (contração fisiológica); colecistopatia crônica; causas sistêmicas (hipoalbuminemia, congestão venosa).',
                measurementLabel: 'Espessura parietal (opcional)',
                measurementPlaceholder: 'Ex: parede medindo 5 mm',
              },
              {
                id: 'polipos_vesiculares',
                label: 'Pólipos',
                subtitle: 'Projeções parietais intraluminais',
                technicalTerm:
                  'nota-se imagem ecogênica nodular fixa à parede vesicular, projetando-se para o lúmen, imóvel às mudanças de decúbito e desprovida de sombra acústica posterior',
                diagnosticImpression:
                  'Imagem polipoide na vesícula biliar (compatível com pólipo de colesterol).',
                differentialDiagnosis:
                  'Pólipo de colesterol; adenomiomatose focal; pólipo adenomatoso.',
                measurementLabel: 'Medida do pólipo (opcional)',
                measurementPlaceholder: 'Ex: medindo 0,5 cm na parede anterior',
              },
              {
                id: 'vesicula_porcelana',
                label: 'Vesícula em Porcelana',
                subtitle: 'Calcificação parietal da vesícula',
                technicalTerm:
                  'identifica-se extensa hiperecogenicidade curvilínea ao longo da parede vesicular, determinando densa sombra acústica posterior que obscurece a avaliação luminal',
                diagnosticImpression:
                  'Calcificação parietal da vesícula biliar (aspecto ecográfico de vesícula em porcelana). Sugere-se complementação propedêutica.',
              },
              {
                id: 'sinal_murphy',
                label: 'Sinal de Murphy US+',
                subtitle: 'Dor à compressão do transdutor sobre a vesícula',
                technicalTerm:
                  'observa-se dor seletiva e reprodutível referida pelo paciente durante a compressão direta da topografia vesicular pelo transdutor ultrassonográfico',
                diagnosticImpression: 'Sinal de Murphy ultrassonográfico positivo.',
              },
            ],
          },
          {
            id: 'cirurgia_previa_vesicula',
            title: 'Cirurgia Prévia',
            findings: [
              {
                id: 'colecistectomia',
                label: 'Colecistectomia',
                subtitle: 'Ausência da vesícula biliar (cirurgia prévia)',
                technicalTerm:
                  'vesícula biliar não caracterizada em sua topografia habitual. Vias biliares intra e extra-hepáticas de calibre conservado, sem sinais de ectasia',
                diagnosticImpression: 'Sinais de colecistectomia prévia.',
                isSurgery: true,
                surgeryImpression: 'Sinais de colecistectomia prévia.',
              },
            ],
          },
        ],
      },
      {
        id: 'pancreas',
        name: 'Pâncreas',
        reportTitle: 'Pâncreas',
        iconName: 'pancreas',
        normalTechnicalDescription:
          'de morfologia, contornos e dimensões normais nas porções visualizadas (cabeça, corpo e cauda). Parênquima com ecogenicidade e ecotextura preservadas, sem dilatação do ducto pancreático principal.',
        categories: [
          {
            id: 'alteracoes_pancreas',
            title: 'Alterações Parenquimatosas e Visualização',
            findings: [
              {
                id: 'lipossubstituicao_pancreatica',
                label: 'Lipossubstituição Pancreática',
                subtitle: 'Aumento difuso da ecogenicidade pancreática',
                technicalTerm:
                  'apresenta dimensões e contornos preservados, exibindo aumento difuso e homogêneo de sua ecogenicidade parenquimatosa em relação ao fígado, sem dilatação do ducto de Wirsung',
                diagnosticImpression: 'Aumento difuso da ecogenicidade pancreática (lipossubstituição).',
              },
              {
                id: 'pancreatite_aguda',
                label: 'Sinais de Processo Inflamatório (Pancreatite)',
                subtitle: 'Aumento dimensional e hipoecogenicidade difusa/focal',
                technicalTerm:
                  'apresenta aumento dimensional difuso, contornos mal definidos e redução da ecogenicidade parenquimatosa, associada a hiperecogenicidade da gordura peripancreática e fina lâmina líquida laminar adjacente',
                diagnosticImpression:
                  'Alterações ecográficas pancreáticas sugestivas de processo inflamatório agudo (pancreatite). Recomenda-se correlação clínico-laboratorial.',
              },
              {
                id: 'interposicao_gasosa_pancreas',
                label: 'Visualização Prejudicada por Interposição Gasosa',
                subtitle: 'Limitação acústica por meteorismo intestinal',
                technicalTerm:
                  'parcialmente avaliado devido à acentuada interposição gasosa de alças intestinais no andar superior do abdome; nos segmentos acessíveis da cabeça e corpo proximal, apresenta aspecto ecográfico habitual',
                diagnosticImpression: '',
              },
            ],
          },
        ],
      },
      {
        id: 'rins',
        name: 'Rins',
        reportTitle: 'Rins',
        iconName: 'kidneys',
        normalTechnicalDescription:
          'rins direito e esquerdo tópicos, de dimensões, contornos e mobilidade respiratória normais. Parênquima bilateralmente com espessura e ecogenicidade preservadas, mantendo adequada diferenciação corticomedular. Ausência de imagens calculosas ou sinais de ectasia pielocalicinal em ambos os rins.',
        categories: [
          {
            id: 'litiase_hidronefrose',
            title: 'Litíase e Dilatação do Sistema Coletor',
            findings: [
              {
                id: 'nefrolitiase_direita',
                label: 'Nefrolitíase à Direita (Não Obstrutiva)',
                subtitle: 'Foco hiperecogênico calicinal no rim direito',
                technicalTerm:
                  'no rim direito, observa-se foco hiperecogênico localizado em grupamento calicinal, produtor de sombra acústica posterior, sem determinar dilatação do sistema coletor homolateral. O rim esquerdo apresenta aspecto normal',
                diagnosticImpression: 'Microlitíase / nefrolitíase renal à direita, sem sinais obstrutivos.',
                measurementLabel: 'Medida e grupamento calicinal (opcional)',
                measurementPlaceholder: 'Ex: medindo 0,5 cm no grupamento calicinal inferior',
              },
              {
                id: 'nefrolitiase_esquerda',
                label: 'Nefrolitíase à Esquerda (Não Obstrutiva)',
                subtitle: 'Foco hiperecogênico calicinal no rim esquerdo',
                technicalTerm:
                  'no rim esquerdo, identifica-se foco hiperecogênico em grupamento calicinal, formador de sombra acústica posterior definida, sem ectasia pielocalicinal associada. O rim direito apresenta aspecto habitual',
                diagnosticImpression: 'Microlitíase / nefrolitíase renal à esquerda, sem sinais obstrutivos.',
                measurementLabel: 'Medida e grupamento calicinal (opcional)',
                measurementPlaceholder: 'Ex: medindo 0,6 cm no grupamento calicinal médio',
              },
              {
                id: 'nefrolitiase_bilateral',
                label: 'Nefrolitíase Bilateral',
                subtitle: 'Cálculos calicinais em ambos os rins',
                technicalTerm:
                  'observam-se imagens hiperecogênicas produtoras de sombra acústica posterior projetadas nos seios renais bilateralmente, sem sinais de dilatação pielocalicinal no momento do exame',
                diagnosticImpression: 'Nefrolitíase bilateral não obstrutiva.',
                measurementLabel: 'Medidas dos maiores cálculos (opcional)',
                measurementPlaceholder: 'Ex: até 0,6 cm à direita e 0,5 cm à esquerda',
              },
              {
                id: 'hidronefrose_direita',
                label: 'Hidronefrose à Direita',
                subtitle: 'Ectasia pielocalicinal no rim direito',
                technicalTerm:
                  'observa-se afastamento dos ecos do seio renal direito por conteúdo anecoico comunicante, caracterizando dilatação pielocalicinal e do terço proximal do ureter homolateral',
                diagnosticImpression: 'Ectasia pielocalicinal (hidronefrose) à direita.',
              },
              {
                id: 'hidronefrose_esquerda',
                label: 'Hidronefrose à Esquerda',
                subtitle: 'Ectasia pielocalicinal no rim esquerdo',
                technicalTerm:
                  'observa-se dilatação do sistema pielocalicinal esquerdo por conteúdo anecoico, estendendo-se à junção pieloureteral homolateral',
                diagnosticImpression: 'Ectasia pielocalicinal (hidronefrose) à esquerda.',
              },
            ],
          },
          {
            id: 'cistos_parenquima_rins',
            title: 'Cistos, Parênquima e Cirurgia',
            findings: [
              {
                id: 'cisto_renal_direito',
                label: 'Cisto Cortical Simples no Rim Direito',
                subtitle: 'Formação anecoica circunscrita na cortical direita',
                technicalTerm:
                  'nota-se imagem cística cortical no rim direito, arredondada, de paredes finas e regulares, conteúdo anecoico homogêneo e reforço acústico posterior',
                diagnosticImpression: 'Cisto cortical simples no rim direito.',
                measurementLabel: 'Medida e terço renal (opcional)',
                measurementPlaceholder: 'Ex: medindo 2,1 cm no terço médio',
              },
              {
                id: 'cisto_renal_esquerdo',
                label: 'Cisto Cortical Simples no Rim Esquerdo',
                subtitle: 'Formação anecoica circunscrita na cortical esquerda',
                technicalTerm:
                  'nota-se imagem cística cortical simples no rim esquerdo, de contornos regulares, paredes finas, conteúdo anecoico e reforço acústico posterior',
                diagnosticImpression: 'Cisto cortical simples no rim esquerdo.',
                measurementLabel: 'Medida e terço renal (opcional)',
                measurementPlaceholder: 'Ex: medindo 1,8 cm no polo superior',
              },
              {
                id: 'nefropatia_cronica',
                label: 'Sinais de Nefropatia Parenquimatosa Bilateral',
                subtitle: 'Aumento da ecogenicidade cortical e redução da diferenciação',
                technicalTerm:
                  'rins apresentando dimensões globalmente reduzidas, contornos levemente lobulados, afilamento da espessura cortical e aumento difuso da ecogenicidade do parênquima, determinando redução da diferenciação corticomedular bilateralmente',
                diagnosticImpression: 'Sinais ecográficos de nefropatia parenquimatosa crônica bilateral.',
              },
              {
                id: 'nefrectomia_direita',
                label: 'Nefrectomia à Direita',
                subtitle: 'Ausência cirúrgica do rim direito',
                technicalTerm:
                  'rim direito não caracterizado em sua loja anatômica habitual. Rim esquerdo tópico, com hipertrofia vicariante e ecotextura preservada',
                diagnosticImpression: 'Sinais de nefrectomia prévia à direita.',
                isSurgery: true,
                surgeryImpression: 'Sinais de nefrectomia prévia à direita.',
              },
              {
                id: 'nefrectomia_esquerda',
                label: 'Nefrectomia à Esquerda',
                subtitle: 'Ausência cirúrgica do rim esquerdo',
                technicalTerm:
                  'rim esquerdo não caracterizado em sua loja anatômica habitual. Rim direito tópico, exibindo hipertrofia compensatória e arquitetura corticomedular mantida',
                diagnosticImpression: 'Sinais de nefrectomia prévia à esquerda.',
                isSurgery: true,
                surgeryImpression: 'Sinais de nefrectomia prévia à esquerda.',
              },
            ],
          },
        ],
      },
      {
        id: 'baco',
        name: 'Baço',
        reportTitle: 'Baço',
        iconName: 'spleen',
        normalTechnicalDescription:
          'tópico, com forma, contornos e dimensões normais. Ecotextura parenquimatosa homogênea e ecogenicidade habitual, sem lesões focais.',
        categories: [
          {
            id: 'alteracoes_baco',
            title: 'Alterações Esplênicas e Cirurgia',
            findings: [
              {
                id: 'esplenomegalia',
                label: 'Esplenomegalia',
                subtitle: 'Aumento das dimensões esplênicas',
                technicalTerm:
                  'apresenta dimensões aumentadas e bordas inferiores arredondadas, mantendo ecotextura parenquimatosa homogênea e vascularização hilar pérvia ao Doppler',
                diagnosticImpression: 'Esplenomegalia homogênea.',
                measurementLabel: 'Eixo longitudinal ou índice esplênico (opcional)',
                measurementPlaceholder: 'Ex: medindo 14,2 cm no eixo longitudinal',
              },
              {
                id: 'baco_acessorio',
                label: 'Baço Acessório',
                subtitle: 'Nódulo parênquima-símile junto ao hilo esplênico',
                technicalTerm:
                  'junto ao hilo esplênico, observa-se imagem nodular bem circunscrita, arredondada, com ecogenicidade e ecotextura idênticas às do parênquima esplênico principal',
                diagnosticImpression: 'Imagem nodular para-hilar compatível com baço acessório (variação anatômica).',
                measurementLabel: 'Medida do baço acessório (opcional)',
                measurementPlaceholder: 'Ex: medindo 1,2 cm',
              },
              {
                id: 'esplenectomia',
                label: 'Esplenectomia',
                subtitle: 'Ausência cirúrgica do baço',
                technicalTerm:
                  'não caracterizado na loja esplênica habitual',
                diagnosticImpression: 'Sinais de esplenectomia prévia.',
                isSurgery: true,
                surgeryImpression: 'Sinais de esplenectomia prévia.',
              },
            ],
          },
        ],
      },
      {
        id: 'bexiga',
        name: 'Bexiga',
        reportTitle: 'Bexiga',
        iconName: 'bladder',
        normalTechnicalDescription:
          'com boa repleção líquida, apresentando paredes finas, lisas e regulares. Conteúdo inteiramente anecoico, sem imagens calculosas ou vegetações intraluminais.',
        categories: [
          {
            id: 'alteracoes_bexiga',
            title: 'Alterações Parietais e Luminais',
            findings: [
              {
                id: 'espessamento_detrusor',
                label: 'Espessamento Parietal / Trabeculação (Bexiga de Esforço)',
                subtitle: 'Hipertrofia da musculatura detrusora',
                technicalTerm:
                  'apresenta espessamento difuso e trabeculado de suas paredes, sugestivo de sobrecarga pressórica da musculatura detrusora, com conteúdo luminal anecoico',
                diagnosticImpression:
                  'Espessamento e trabeculação parietal vesical (sinais de bexiga de esforço).',
                measurementLabel: 'Espessura parietal ou resíduo pós-miccional (opcional)',
                measurementPlaceholder: 'Ex: parede de 6 mm / resíduo de 85 ml',
              },
              {
                id: 'calculo_vesical',
                label: 'Cálculo Vesical (Cistolitíase)',
                subtitle: 'Imagem hiperecogênica móvel na luz vesical',
                technicalTerm:
                  'identifica-se imagem hiperecogênica intraluminal, produtora de sombra acústica posterior definida e móvel às mudanças de decúbito',
                diagnosticImpression: 'Litíase vesical.',
                measurementLabel: 'Medida do cálculo (opcional)',
                measurementPlaceholder: 'Ex: medindo 1,1 cm',
              },
              {
                id: 'baixa_replecao_vesical',
                label: 'Bexiga com Baixa Repleção',
                subtitle: 'Volume urinário reduzido limitando avaliação parietal',
                technicalTerm:
                  'encontra-se com reduzida repleção líquida no momento do exame, fator que limita a adequada avaliação da espessura parietal; contudo, sem alterações grosseiras evidentes',
                diagnosticImpression: '',
              },
            ],
          },
        ],
      },
      {
        id: 'aorta',
        name: 'Aorta',
        reportTitle: 'Aorta Abdominal e Grandes Vasos',
        iconName: 'aorta',
        normalTechnicalDescription:
          'aorta abdominal e veia cava inferior pérvias, com trajeto, calibre e paredes de aspecto normal nos segmentos acessíveis do retroperitônio.',
        categories: [
          {
            id: 'alteracoes_aorta',
            title: 'Alterações Vasculares',
            findings: [
              {
                id: 'ateromatose_aortica',
                label: 'Ateromatose Aórtica Parietal',
                subtitle: 'Placas Parietais Calcificadas Sem Ectasia',
                technicalTerm:
                  'aorta abdominal de trajeto levemente tortuoso e calibre conservado, exibindo placas parietais hiperecogênicas esparsas produtoras de sombra acústica, compatíveis com calcificações ateromatosas',
                diagnosticImpression: 'Ateromatose da aorta abdominal, com calibre preservado.',
              },
              {
                id: 'ectasia_aneurisma_aorta',
                label: 'Ectasia / Aneurisma de Aorta Infrarrenal',
                subtitle: 'Dilatação focal do segmento infrarrenal da aorta',
                technicalTerm:
                  'aorta abdominal apresentando dilatação fusiforme em seu segmento infrarrenal, com trombo mural parietal concêntrico e luz verdadeira pérvia ao Doppler colorido',
                diagnosticImpression:
                  'Dilatação aneurismática da aorta abdominal infrarrenal. Sugere-se avaliação vascular especializada.',
                measurementLabel: 'Diâmetro transverso/anteroposterior máximo (opcional)',
                measurementPlaceholder: 'Ex: diâmetro máximo de 3,8 cm',
              },
            ],
          },
        ],
      },
      {
        id: 'prostata',
        name: 'Próstata',
        reportTitle: 'Próstata',
        iconName: 'prostate',
        normalTechnicalDescription:
          'avaliada por via suprapúbica, apresenta contornos regulares, dimensões conservadas e ecotextura parenquimatosa homogênea.',
        categories: [
          {
            id: 'alteracoes_prostata',
            title: 'Alterações Prostáticas (Via Abdominal)',
            findings: [
              {
                id: 'aumento_prostatico',
                label: 'Aumento Volumétrico Prostático (HPB)',
                subtitle: 'Crescimento prostático com ecotextura heterogênea',
                technicalTerm:
                  'avaliada por via suprapúbica, apresenta dimensões aumentadas, contornos lobulados e ecotextura difusamente heterogênea às custas da zona de transição, determinando impressão sobre o assoalho vesical',
                diagnosticImpression:
                  'Aumento volumétrico prostático com sinais de repercussão sobre o assoalho vesical.',
                measurementLabel: 'Volume prostático estimado (opcional)',
                measurementPlaceholder: 'Ex: peso estimado em 52 g (52 cm³)',
              },
              {
                id: 'calcificacoes_prostaticas',
                label: 'Calcificações Parenquimatosas',
                subtitle: 'Focos ecogênicos periuretrais / corpora amylacea',
                technicalTerm:
                  'exibe focos hiperecogênicos puntiformes na região periuretral e transição cirúrgica, sugestivos de calcificações distróficas (corpora amylacea)',
                diagnosticImpression: 'Calcificações prostáticas benignas.',
              },
              {
                id: 'prostatectomia',
                label: 'Prostatectomia Prévia',
                subtitle: 'Loja prostática vazia pós-cirúrgica',
                technicalTerm:
                  'não caracterizada em sua topografia habitual, observando-se afundamento em funil do colo vesical na loja cirúrgica',
                diagnosticImpression: 'Sinais de prostatectomia prévia.',
                isSurgery: true,
                surgeryImpression: 'Sinais de prostatectomia prévia.',
              },
              {
                id: 'nao_aplicavel_feminino',
                label: 'Não Aplicável (Paciente do Sexo Feminino)',
                subtitle: 'Omitir avaliação prostática no laudo final',
                technicalTerm: '__OMIT_ORGAN__',
                diagnosticImpression: '',
              },
            ],
          },
        ],
      },
      {
        id: 'observacoes',
        name: 'Observações',
        reportTitle: 'Cavidade Abdominal',
        iconName: 'notes',
        normalTechnicalDescription:
          'ausência de líquido livre ou coleções organizadas na cavidade peritoneal.',
        categories: [
          {
            id: 'cavidade_cirurgias',
            title: 'Líquido Livre e Cirurgias Abdominais Adicionais',
            findings: [
              {
                id: 'ascite_leve',
                label: 'Líquido Livre (Ascite Leve/Moderada)',
                subtitle: 'Presença de líquido anecoico nos recessos peritoneais',
                technicalTerm:
                  'observa-se presença de líquido livre anecoico distribuído no espaço hepatorrenal (recesso de Morrison), goteiras parietocólicas e escavação pélvica',
                diagnosticImpression: 'Ascite de pequeno/moderado volume.',
              },
              {
                id: 'apendicectomia_previa',
                label: 'Apendicectomia Prévia',
                subtitle: 'Histórico confirmado de ressecção apendicular',
                technicalTerm:
                  'ausência de líquido livre na cavidade peritoneal. Status pós-cirúrgico abdominal informado',
                diagnosticImpression: 'Sinais de apendicectomia prévia.',
                isSurgery: true,
                surgeryImpression: 'Sinais de apendicectomia prévia.',
              },
              {
                id: 'histerectomia_previa',
                label: 'Histerectomia Prévia',
                subtitle: 'Ausência cirúrgica do útero',
                technicalTerm:
                  'ausência de líquido livre na cavidade peritoneal. Útero não caracterizado na escavação pélvica',
                diagnosticImpression: 'Sinais de histerectomia prévia.',
                isSurgery: true,
                surgeryImpression: 'Sinais de histerectomia prévia.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'vias_urinarias',
    shortTitle: 'Vias Urinárias',
    fullTitle: 'Ultrassonografia dos Rins e Vias Urinárias',
    reportHeader: 'Ultrassonografia dos Rins e Vias Urinárias',
    technicalDescription:
      'Exame realizado com transdutor convexo multifrequencial (3,5 a 5,0 MHz) em modo B para avaliação morfológica dos rins, ureteres e bexiga urinária.',
    organs: [
      {
        id: 'rim_direito',
        name: 'Rim Direito',
        reportTitle: 'Rim Direito',
        iconName: 'kidneys',
        normalTechnicalDescription:
          'tópico, de dimensões, contornos e espessura parenquimatosa normais, com adequada diferenciação corticomedular. Seio renal ecogênico habitual, sem imagens calculosas ou sinais de hidronefrose.',
        categories: [
          {
            id: 'achados_rd',
            title: 'Achados do Rim Direito',
            findings: [
              {
                id: 'calculo_rd',
                label: 'Cálculo Renal à Direita',
                subtitle: 'Imagem hiperecogênica calicinal com sombra acústica',
                technicalTerm:
                  'apresenta dimensões e parênquima preservados, identificando-se imagem hiperecogênica calicinal produtora de sombra acústica posterior definida',
                diagnosticImpression: 'Nefrolitíase à direita.',
                measurementLabel: 'Medida e cálice (opcional)',
                measurementPlaceholder: 'Ex: 0,7 cm no cálice inferior',
              },
              {
                id: 'hidronefrose_rd',
                label: 'Dilatação Pielocalicinal Direita',
                subtitle: 'Afastamento dos ecos do seio renal por líquido anecoico',
                technicalTerm:
                  'apresenta ectasia do sistema pielocalicinal caracterizada por formação anecoica ramificada no seio renal',
                diagnosticImpression: 'Hidronefrose à direita.',
              },
              {
                id: 'cisto_simples_rd',
                label: 'Cisto Simples Cortical Direito',
                subtitle: 'Lesão cística anecoica de paredes finas',
                technicalTerm:
                  'observa-se formação cística cortical simples, arredondada, anecoica, de paredes finas e com reforço acústico posterior',
                diagnosticImpression: 'Cisto cortical simples no rim direito.',
                measurementLabel: 'Medida do cisto (opcional)',
                measurementPlaceholder: 'Ex: 1,9 cm no terço médio',
              },
            ],
          },
        ],
      },
      {
        id: 'rim_esquerdo',
        name: 'Rim Esquerdo',
        reportTitle: 'Rim Esquerdo',
        iconName: 'kidneys',
        normalTechnicalDescription:
          'tópico, de dimensões, contornos e espessura parenquimatosa normais, mantendo relação corticomedular preservada. Ausência de cálculos ou dilatação pielocalicinal.',
        categories: [
          {
            id: 'achados_re',
            title: 'Achados do Rim Esquerdo',
            findings: [
              {
                id: 'calculo_re',
                label: 'Cálculo Renal à Esquerda',
                subtitle: 'Imagem hiperecogênica calicinal com sombra acústica',
                technicalTerm:
                  'apresenta dimensões e parênquima preservados, identificando-se foco hiperecogênico calicinal produtor de sombra acústica posterior nítida',
                diagnosticImpression: 'Nefrolitíase à esquerda.',
                measurementLabel: 'Medida e cálice (opcional)',
                measurementPlaceholder: 'Ex: 0,6 cm no cálice médio',
              },
              {
                id: 'hidronefrose_re',
                label: 'Dilatação Pielocalicinal Esquerda',
                subtitle: 'Ectasia do sistema coletor esquerdo',
                technicalTerm:
                  'exibe dilatação pielocalicinal caracterizada por conteúdo anecoico distendendo a pelve e os cálices renais',
                diagnosticImpression: 'Hidronefrose à esquerda.',
              },
            ],
          },
        ],
      },
      {
        id: 'ureteres',
        name: 'Ureteres',
        reportTitle: 'Ureteres',
        iconName: 'aorta',
        normalTechnicalDescription:
          'de calibre normal, não visualizados por não se encontrarem ectasiados nos segmentos acessíveis. Jatos ureterais presentes e simétricos ao estudo Doppler colorido.',
        categories: [
          {
            id: 'achados_ureter',
            title: 'Ureterolitíase e Ectasia',
            findings: [
              {
                id: 'calculo_jup_juv',
                label: 'Cálculo em Junção Ureterovesical (JUV)',
                subtitle: 'Cálculo impactado no meato ureteral com hidroureter',
                technicalTerm:
                  'observa-se ectasia ureteral até a junção ureterovesical, onde se identifica imagem hiperecogênica impactada produtora de sombra acústica posterior e artefato de cintilação ao Doppler colorido',
                diagnosticImpression:
                  'Ureterolitíase distal na junção ureterovesical com ectasia a montante.',
                measurementLabel: 'Medida e lateralidade (opcional)',
                measurementPlaceholder: 'Ex: cálculo de 0,5 cm na JUV esquerda',
              },
            ],
          },
        ],
      },
      {
        id: 'bexiga_vu',
        name: 'Bexiga',
        reportTitle: 'Bexiga Urinária',
        iconName: 'bladder',
        normalTechnicalDescription:
          'bem distendida, com paredes finas e regulares e conteúdo anecoico homogêneo. Resíduo pós-miccional fisiológico (desprezível).',
        categories: [
          {
            id: 'achados_bexiga_vu',
            title: 'Alterações Vesicais e Resíduo Pós-Miccional',
            findings: [
              {
                id: 'residuo_elevado',
                label: 'Resíduo Pós-Miccional Elevado',
                subtitle: 'Esvaziamento vesical incompleto após micção',
                technicalTerm:
                  'apresenta paredes levemente espessadas e volume residual pós-miccional acentuado após tentativa miccional espontânea',
                diagnosticImpression: 'Resíduo vesical pós-miccional elevado.',
                measurementLabel: 'Volumes pré e pós-miccional (opcional)',
                measurementPlaceholder: 'Ex: pré-miccional 420 ml / pós-miccional 135 ml',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'parede_abdominal',
    shortTitle: 'Parede Abdominal',
    fullTitle: 'Ultrassonografia de Parede Abdominal',
    reportHeader: 'Ultrassonografia de Parede Abdominal',
    technicalDescription:
      'Exame realizado com transdutor linear de alta frequência (7-12 MHz) em modo B, para avaliação em tempo real das estruturas da parede abdominal na região de interesse, complementado com manobras dinâmicas (Valsalva) quando necessário.',
    organs: [
      {
        id: 'pele_subcutaneo',
        name: 'Pele e Subcutâneo',
        reportTitle: 'Pele e Tecido Subcutâneo',
        iconName: 'layers',
        normalTechnicalDescription:
          'A pele apresenta espessura e ecogenicidade normais. O tecido celular subcutâneo exibe ecotextura e espessura preservadas, sem evidências de coleções, nódulos, edema ou trajetos fistulosos.',
        categories: [
          {
            id: 'achados_subcutaneo',
            title: 'Alterações do Subcutâneo',
            findings: [
              {
                id: 'lipoma_parede',
                label: 'Nódulo Sugestivo de Lipoma Subcutâneo',
                subtitle: 'Formação ovalada iso/hiperecoica paralela à pele',
                technicalTerm:
                  'no tecido celular subcutâneo da região de interesse, observa-se formação nodular ovalada, bem circunscrita, de orientação paralela aos planos cutâneos e ecotextura estriada isoecogênica ao tecido adiposo adjacente, sem fluxo ao Doppler',
                diagnosticImpression: 'Imagem nodular no tecido celular subcutâneo compatível com lipoma.',
                measurementLabel: 'Dimensões e topografia (opcional)',
                measurementPlaceholder: 'Ex: medindo 2,4 x 0,9 cm no flanco direito',
              },
              {
                id: 'colecao_seroma',
                label: 'Coleção Líquida Subcutânea (Seroma/Hematoma)',
                subtitle: 'Coleção laminar anecoica ou com finos debris',
                technicalTerm:
                  'no plano subcutâneo, junto à cicatriz cirúrgica, identifica-se coleção líquida bem delimitada, de conteúdo predominantemente anecoico com finas septações internas, sem hiperemia adjacente',
                diagnosticImpression: 'Coleção líquida no tecido celular subcutâneo (compatível com seroma/hematoma em organização).',
                measurementLabel: 'Medidas e volume estimado (opcional)',
                measurementPlaceholder: 'Ex: medindo 4,2 x 1,5 x 2,0 cm (vol: 6,5 ml)',
              },
            ],
          },
        ],
      },
      {
        id: 'musculatura_parede',
        name: 'Musculatura',
        reportTitle: 'Musculatura',
        iconName: 'muscle',
        normalTechnicalDescription:
          'Os planos musculares, incluindo os músculos retos abdominais e oblíquos, apresentam contornos regulares, espessura conservada e ecotextura fibrilar característica da normalidade. Não foram observadas soluções de continuidade (hérnias ou diástases), hematomas, coleções intramusculares ou lesões focais. A linha alba e as aponeuroses adjacentes mostram-se íntegras.',
        categories: [
          {
            id: 'diastase_musculo',
            title: 'Diástase e Planos Musculares',
            findings: [
              {
                id: 'diastase_retos',
                label: 'Diástase dos Músculos Retos Abdominais',
                subtitle: 'Afastamento anormal dos ventres dos retos abdominais',
                technicalTerm:
                  'os ventres dos músculos retos abdominais apresentam ecotextura fibrilar preservada, porém observa-se alargamento da linha alba na região supraumbilical com abaulamento às manobras de esforço, sem descontinuidade aponeurótica',
                diagnosticImpression: 'Diástase dos músculos retos abdominais.',
                measurementLabel: 'Distância inter-retos (opcional)',
                measurementPlaceholder: 'Ex: afastamento transversal de 3,2 cm',
              },
            ],
          },
        ],
      },
      {
        id: 'linha_peritoneal',
        name: 'Linha Peritoneal',
        reportTitle: 'Linha Peritoneal e Gordura Pré-peritoneal',
        iconName: 'layers',
        normalTechnicalDescription:
          'A linha peritoneal encontra-se regular e contínua, deslizando normalmente durante os movimentos respiratórios. A gordura pré-peritoneal tem aspecto habitual. Não há evidência de herniações do conteúdo intra-abdominal através de defeitos na parede.',
        categories: [
          {
            id: 'hernias_parede',
            title: 'Defeitos Aponeuróticos e Hérnias',
            findings: [
              {
                id: 'hernia_umbilical',
                label: 'Hérnia Umbilical (Conteúdo Adiposo Redutível)',
                subtitle: 'Solução de continuidade no anel umbilical',
                technicalTerm:
                  'identifica-se solução de continuidade aponeurótica na topografia do anel umbilical, através da qual se observa protrusão de tecido adiposo pré-peritoneal acentuada durante a manobra de Valsalva, redutível à compressão com o transdutor',
                diagnosticImpression: 'Hérnia umbilical de conteúdo adiposo, redutível.',
                measurementLabel: 'Diâmetro do colo herniário (opcional)',
                measurementPlaceholder: 'Ex: colo herniário medindo 0,9 cm',
              },
              {
                id: 'hernia_incisional',
                label: 'Hérnia Incisional',
                subtitle: 'Defeito aponeurótico em topografia de cicatriz prévia',
                technicalTerm:
                  'sob a cicatriz cirúrgica abdominal, caracteriza-se solução de continuidade da aponeurose com insinuação de gordura omental e segmento de alça intestinal delgada com peristalse preservada, redutível ao repouso',
                diagnosticImpression: 'Hérnia incisional redutível, sem sinais ecográficos de encarceramento.',
                measurementLabel: 'Diâmetro do anel herniário (opcional)',
                measurementPlaceholder: 'Ex: anel herniário de 1,8 cm',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'carotidas_vertebrais',
    shortTitle: 'Carótidas e Vertebrais',
    fullTitle: 'Ecodoppler de Artérias Carótidas e Vertebrais',
    reportHeader: 'LAUDO DE ECODOPPLER DE ARTÉRIAS CARÓTIDAS E VERTEBRAIS',
    technicalDescription:
      'Exame realizado com transdutor linear de alta frequência, utilizando as modalidades em modo B, Doppler colorido e Doppler espectral para avaliação morfológica e hemodinâmica das artérias carótidas comuns, internas, externas e vertebrais.',
    organs: [
      {
        id: 'carotida_direita',
        name: 'Sistema Carotídeo Direito',
        reportTitle: 'SISTEMA CAROTÍDEO DIREITO',
        iconName: 'vascular',
        normalTechnicalDescription:
          'ACC, bifurcação, ACI e ACE direitas pérvias, com CMI de 0,7 mm (normal), paredes livres de placas ateromatosas e velocidades normais (ACC VPS 80 cm/s, VDF 20 cm/s; ACI VPS 90 cm/s, VDF 30 cm/s; Relação ACI/ACC 1,1).',
        categories: [
          {
            id: 'achados_carotida_d',
            title: 'Morfologia e Hemodinâmica Carotídea Direita',
            findings: [
              {
                id: 'espessamento_cmi_d',
                label: 'Espessamento do Complexo Médio-Intimal Direito',
                subtitle: 'CMI >= 0,9 mm na artéria carótida comum direita',
                technicalTerm:
                  'Espessamento do complexo médio-intimal (CMI: 0,9 mm - aumentado) na artéria carótida comum direita',
                diagnosticImpression: 'Espessamento do complexo médio-intimal na artéria carótida comum direita.',
                measurementLabel: 'Medida do CMI e Velocidades (opcional)',
                measurementPlaceholder: 'Ex: CMI 1,0 mm / VPS 82 cm/s',
              },
              {
                id: 'placa_sem_estenose_d',
                label: 'Placa Ateromatosa Direita (< 50% — Sem Repercussão)',
                subtitle: 'Placa calcificada ou mista sem elevação de velocidades',
                technicalTerm:
                  'Presença de placa ateromatosa calcificada de superfície regular no bulbo carotídeo e origem da ACI direita, determinando estenose inferior a 50%, sem aumento significativo das velocidades de fluxo (VPS: 95 cm/s, VDF: 30 cm/s, Relação ACI/ACC: 1,2)',
                diagnosticImpression:
                  'Ateromatose carotídea à direita, determinando estenose discreta (< 50%), sem repercussão hemodinâmica.',
              },
              {
                id: 'estenose_moderada_d',
                label: 'Estenose Carotídea Moderada à Direita (50–69%)',
                subtitle: 'VPS entre 125–230 cm/s e relação ACI/ACC 2,0–4,0',
                technicalTerm:
                  'Presença de placa ateromatosa mista de superfície regular na parede posterior do bulbo e terço proximal da ACI direita, determinando turbilhonamento ao Doppler colorido e aumento de velocidades (VPS: 175 cm/s, VDF: 60 cm/s, Relação ACI/ACC: 2,2)',
                diagnosticImpression:
                  'Placa ateromatosa na artéria carótida interna direita, determinando estenose de grau moderado (50-69%).',
                measurementLabel: 'VPS / VDF / Relação ACI/ACC (opcional)',
                measurementPlaceholder: 'Ex: VPS 175 cm/s, VDF 60 cm/s, Rel 2,2',
              },
            ],
          },
        ],
      },
      {
        id: 'carotida_esquerda',
        name: 'Sistema Carotídeo Esquerdo',
        reportTitle: 'SISTEMA CAROTÍDEO ESQUERDO',
        iconName: 'vascular',
        normalTechnicalDescription:
          'ACC, bifurcação, ACI e ACE esquerdas pérvias, com CMI de 0,7 mm (normal), paredes livres de placas ateromatosas e velocidades normais (ACC VPS 85 cm/s, VDF 22 cm/s; ACI VPS 92 cm/s, VDF 30 cm/s; Relação ACI/ACC 1,1).',
        categories: [
          {
            id: 'achados_carotida_e',
            title: 'Morfologia e Hemodinâmica Carotídea Esquerda',
            findings: [
              {
                id: 'espessamento_cmi_e',
                label: 'Espessamento do Complexo Médio-Intimal Esquerdo',
                subtitle: 'CMI >= 0,9 mm na artéria carótida comum esquerda',
                technicalTerm:
                  'Espessamento do complexo médio-intimal (CMI: 0,9 mm - aumentado) na artéria carótida comum esquerda',
                diagnosticImpression: 'Espessamento do complexo médio-intimal na artéria carótida comum esquerda.',
                measurementLabel: 'Medida do CMI e Velocidades (opcional)',
                measurementPlaceholder: 'Ex: CMI 0,9 mm / VPS 85 cm/s',
              },
              {
                id: 'placa_sem_estenose_e',
                label: 'Placa Ateromatosa Esquerda (< 50% — Sem Repercussão)',
                subtitle: 'Placa calcificada ou mista sem elevação de velocidades',
                technicalTerm:
                  'Presença de placa ateromatosa calcificada na bifurcação e origem da ACI esquerda, determinando estenose inferior a 50%, com velocidades normais (VPS: 95 cm/s, VDF: 28 cm/s, Relação ACI/ACC: 1,1)',
                diagnosticImpression:
                  'Ateromatose carotídea à esquerda, determinando estenose discreta (< 50%), sem repercussão hemodinâmica.',
              },
              {
                id: 'estenose_moderada_e',
                label: 'Estenose Carotídea Moderada à Esquerda (50–69%)',
                subtitle: 'Placa mista com aumento de velocidades (VPS 180 cm/s)',
                technicalTerm:
                  'Presença de placa ateromatosa mista (predominantemente hipoecoica), de superfície regular, localizada na parede posterior do bulbo e terço proximal da ACI esquerda, determinando turbilhonamento do fluxo e aumento de velocidades (VPS: 180 cm/s, VDF: 65 cm/s, Relação ACI/ACC: 2,1)',
                diagnosticImpression:
                  'Placa ateromatosa na artéria carótida interna esquerda, determinando estenose de grau moderado (50-69%).',
                measurementLabel: 'VPS / VDF / Relação ACI/ACC (opcional)',
                measurementPlaceholder: 'Ex: VPS 180 cm/s, VDF 65 cm/s, Rel 2,1',
              },
            ],
          },
        ],
      },
      {
        id: 'arterias_vertebrais',
        name: 'Artérias Vertebrais',
        reportTitle: 'ARTÉRIAS VERTEBRAIS',
        iconName: 'vascular',
        normalTechnicalDescription:
          'Artérias vertebrais direita (VPS: 50 cm/s) e esquerda (VPS: 55 cm/s) identificadas entre os processos transversos vertebrais, apresentando fluxo anterógrado de baixa resistência e velocidades normais.',
        categories: [
          {
            id: 'achados_vertebrais',
            title: 'Hemodinâmica Vertebral',
            findings: [
              {
                id: 'hipoplasia_vertebral_d',
                label: 'Assimetria / Hipoplasia Vertebral Direita',
                subtitle: 'Calibre reduzido com fluxo anterógrado de maior resistência',
                technicalTerm:
                  'Artéria vertebral direita de calibre reduzido (hipoplásica), mantendo fluxo anterógrado de velocidade reduzida (VPS: 28 cm/s) e dominância hemodinâmica da artéria vertebral esquerda (VPS: 60 cm/s)',
                diagnosticImpression: 'Assimetria de calibre das artérias vertebrais, com dominância esquerda.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'tireoide',
    shortTitle: 'Tireoide',
    fullTitle: 'Ultrassonografia da Tireoide e Região Cervical',
    reportHeader: 'Ultrassonografia da Tireoide',
    technicalDescription:
      'Exame realizado com transdutor linear multifrequencial de alta resolução (7,5 a 12 MHz) em modo B, complementado com estudo Doppler colorido da glândula tireoide e cadeias cervicais.',
    organs: [
      {
        id: 'lobo_direito_tir',
        name: 'Lobo Direito',
        reportTitle: 'Lobo Direito',
        iconName: 'thyroid',
        normalTechnicalDescription:
          'apresenta dimensões, contornos e morfologia normais. O parênquima exibe ecotextura homogênea e ecogenicidade habitual, sem evidências de nódulos ou cistos. Padrão vascular preservado ao Doppler colorido.',
        categories: [
          {
            id: 'nodulos_ld_tir',
            title: 'Nódulos e Parênquima (ACR TI-RADS)',
            findings: [
              {
                id: 'cisto_coloide_ld',
                label: 'Cisto Coloide (ACR TI-RADS 1)',
                subtitle: 'Formação cística anecoica com artefato em cauda de cometa',
                technicalTerm:
                  'observa-se formação cística circunscrita, de conteúdo anecoico, exibindo foco ecogênico puntiforme interno produtor de artefato de reverberação posterior em cauda de cometa',
                diagnosticImpression: 'Cisto coloide no lobo direito da tireoide (ACR TI-RADS 1).',
                measurementLabel: 'Medida e terço (opcional)',
                measurementPlaceholder: 'Ex: medindo 0,5 cm no terço médio',
              },
              {
                id: 'nodulo_espongiforme_ld',
                label: 'Nódulo Espongiforme / Misto (ACR TI-RADS 2/3)',
                subtitle: 'Nódulo circunscrito mais largo que alto, isoecoico/espongiforme',
                technicalTerm:
                  'identifica-se formação nodular sólido-cística (predominantemente espongiforme), isoecogênica, de contornos regulares, orientação paralela à pele (mais larga que alta) e sem focos ecogênicos suspeitos',
                diagnosticImpression: 'Nódulo tireoidiano no lobo direito (ACR TI-RADS 2/3).',
                measurementLabel: 'Dimensões nos 3 eixos (opcional)',
                measurementPlaceholder: 'Ex: 1,2 x 0,9 x 0,8 cm no terço inferior',
              },
              {
                id: 'nodulo_hipoecoico_ld',
                label: 'Nódulo Sólido Hipoecoico (ACR TI-RADS 4)',
                subtitle: 'Nódulo sólido hipoecogênico de contornos regulares',
                technicalTerm:
                  'nota-se nódulo sólido, hipoecogênico em relação ao parênquima adjacente, de contornos bem definidos, mais largo que alto e sem calcificações em seu interior',
                diagnosticImpression:
                  'Nódulo sólido no lobo direito da tireoide (ACR TI-RADS 4). Sugere-se correlação com critérios de punção aspirativa conforme dimensões.',
                measurementLabel: 'Dimensões nos 3 eixos (opcional)',
                measurementPlaceholder: 'Ex: 1,1 x 0,8 x 0,8 cm no terço médio',
              },
            ],
          },
        ],
      },
      {
        id: 'lobo_esquerdo_tir',
        name: 'Lobo Esquerdo',
        reportTitle: 'Lobo Esquerdo',
        iconName: 'thyroid',
        normalTechnicalDescription:
          'apresenta dimensões, contornos e morfologia normais. Parênquima de ecotextura homogênea e ecogenicidade preservada, sem lesões focais.',
        categories: [
          {
            id: 'achados_le_tir',
            title: 'Nódulos e Tireoidopatia Difusa',
            findings: [
              {
                id: 'tireoidite_cronica',
                label: 'Sinais de Tireoidite Crônica (Difusa Bilateral)',
                subtitle: 'Heterogeneidade difusa com traves fibrosas e hipoecogenicidade',
                technicalTerm:
                  'ambos os lobos tireoidianos apresentam contornos levemente lobulados e ecotextura difusamente heterogênea, com redução global da ecogenicidade e finas traves ecogênicas fibrosas permeando o parênquima, associadas a vascularização difusamente acentuada ao Doppler colorido',
                diagnosticImpression:
                  'Sinais ecográficos de tireoidopatia parenquimatosa difusa (compatível com tireoidite crônica). Sugere-se correlação laboratorial.',
              },
            ],
          },
        ],
      },
      {
        id: 'istmo_linfonodos',
        name: 'Istmo e Linfonodos',
        reportTitle: 'Istmo e Cadeias Linfonodais Cervicais',
        iconName: 'thyroid',
        normalTechnicalDescription:
          'istmo centrado, de espessura e ecotextura normais. Ausência de linfonodomegalias de aspecto atípico nas cadeias cervicais avaliadas.',
        categories: [
          {
            id: 'achados_istmo_cervical',
            title: 'Alterações de Istmo e Linfonodos',
            findings: [
              {
                id: 'linfonodos_reacionais',
                label: 'Linfonodos Cervicais de Aspecto Habitual / Reacional',
                subtitle: 'Linfonodos alongados com hilo gorduroso preservado',
                technicalTerm:
                  'observam-se linfonodos de morfologia ovalada nas cadeias jugulo-carotídeas superiores, apresentando córtex regular e hilo ecogênico central preservado, de aspecto habitual',
                diagnosticImpression: 'Linfonodos cervicais de aspecto ecográfico habitual/reacional.',
              },
              {
                id: 'tireoidectomia_total',
                label: 'Tireoidectomia Total Prévia',
                subtitle: 'Ausência cirúrgica da glândula tireoide',
                technicalTerm:
                  'glândula tireoide não caracterizada em sua loja anatômica habitual, que se encontra ocupada por tecido fibrocicatricial homogêneo, sem coleções ou formações nodulares residuais',
                diagnosticImpression: 'Sinais de tireoidectomia total prévia, com loja cirúrgica livre.',
                isSurgery: true,
                surgeryImpression: 'Sinais de tireoidectomia total prévia.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pelve_feminina',
    shortTitle: 'Pelve Feminina',
    fullTitle: 'Ultrassonografia Pélvica / Transvaginal',
    reportHeader: 'Ultrassonografia Pélvica Ginecológica',
    technicalDescription:
      'Exame realizado por via endovaginal com transdutor endocavitário multifrequencial (5,0 a 9,0 MHz) em modo B, complementado com estudo Doppler colorido.',
    organs: [
      {
        id: 'utero',
        name: 'Útero',
        reportTitle: 'Útero',
        iconName: 'uterus',
        normalTechnicalDescription:
          'em anteversoflexão, centrado, apresentando dimensões normais, contornos regulares e textura miometrial homogênea, sem evidências de nódulos.',
        categories: [
          {
            id: 'achados_utero',
            title: 'Alterações Miometriais e Cirurgia',
            findings: [
              {
                id: 'mioma_intramural',
                label: 'Nódulo Miometrial (Leiomioma Intramural)',
                subtitle: 'Nódulo sólido hipoecoico circunscrito no miométrio',
                technicalTerm:
                  'apresenta contornos levemente lobulados, identificando-se formação nodular sólida, hipoecogênica e bem circunscrita localizada no miométrio, sem distorcer a cavidade endometrial',
                diagnosticImpression: 'Nódulo miometrial compatível com leiomioma uterino.',
                measurementLabel: 'Dimensões e parede (opcional)',
                measurementPlaceholder: 'Ex: medindo 2,3 x 2,0 cm na parede corporal anterior',
              },
              {
                id: 'adenomiose',
                label: 'Sinais de Adenomiose Miometrial',
                subtitle: 'Assimetria de paredes, estrias acústicas e cistos subendometriais',
                technicalTerm:
                  'apresenta aspecto globoso, com assimetria de espessura entre as paredes corporais e ecotextura miometrial difusamente heterogênea, associada a diminutas imagens císticas subendometriais e estrias acústicas em veneziana',
                diagnosticImpression: 'Sinais ecográficos sugestivos de adenomiose uterina.',
              },
              {
                id: 'histerectomia_pelve',
                label: 'Histerectomia Prévia',
                subtitle: 'Ausência cirúrgica do útero',
                technicalTerm:
                  'não caracterizado na escavação pélvica. Cúpula vaginal de contornos regulares, sem formações expansivas ou coleções adjacentes',
                diagnosticImpression: 'Sinais de histerectomia prévia.',
                isSurgery: true,
                surgeryImpression: 'Sinais de histerectomia prévia.',
              },
            ],
          },
        ],
      },
      {
        id: 'endometrio',
        name: 'Endométrio',
        reportTitle: 'Endométrio',
        iconName: 'uterus',
        normalTechnicalDescription:
          'centrado, regular, homogêneo e com espessura compatível com o status hormonal. Cavidade uterina virtual e livre.',
        categories: [
          {
            id: 'achados_endometrio',
            title: 'Alterações Endometriais e DIU',
            findings: [
              {
                id: 'espessamento_endometrial',
                label: 'Espessamento Endometrial / Polipoide Focal',
                subtitle: 'Aumento de espessura ou imagem ecogênica intracavitária',
                technicalTerm:
                  'apresenta aumento focal de sua espessura às custas de formação hiperecogênica circunscrita na cavidade uterina, exibindo pedículo vascular único ao estudo Doppler colorido',
                diagnosticImpression:
                  'Espessamento endometrial focal sugestivo de pólipo endometrial. Sugere-se correlação histeroscópica.',
                measurementLabel: 'Espessura endometrial / medida do pólipo (opcional)',
                measurementPlaceholder: 'Ex: eco endometrial de 12 mm / imagem de 0,9 cm',
              },
              {
                id: 'diu_normoposicionado',
                label: 'DIU Normoposicionado na Cavidade',
                subtitle: 'Haste longitudinal centrada acima do orifício interno',
                technicalTerm:
                  'identifica-se dispositivo intrauterino (DIU) centrado na cavidade endometrial, com extremidade superior adequadamente posicionada em relação ao fundo uterino e extremidade inferior acima do orifício cervical interno',
                diagnosticImpression: 'Dispositivo intrauterino (DIU) tópico / normoposicionado.',
              },
            ],
          },
        ],
      },
      {
        id: 'ovarios_anexos',
        name: 'Ovários e Fundo de Saco',
        reportTitle: 'Ovários e Fundo de Saco Posterior',
        iconName: 'uterus',
        normalTechnicalDescription:
          'ovários direito e esquerdo tópicos, de dimensões, contornos e ecotextura parenquimatosa normais, contendo folículos habituais para a faixa etária. Fundo de saco posterior livre.',
        categories: [
          {
            id: 'achados_ovarios',
            title: 'Cistos Ovarianos (O-RADS / IOTA)',
            findings: [
              {
                id: 'cisto_folicular_funcional',
                label: 'Cisto Simples Ovariano (O-RADS 2)',
                subtitle: 'Formação unilocular anecoica de paredes finas',
                technicalTerm:
                  'observa-se formação cística unilocular arredondada, de paredes finas e lisas, conteúdo puramente anecoico e sem fluxo parietal ou vegetações internas',
                diagnosticImpression: 'Cisto ovariano simples de aspecto funcional (O-RADS 2).',
                measurementLabel: 'Lateralidade e dimensão (opcional)',
                measurementPlaceholder: 'Ex: medindo 2,8 cm no ovário direito',
              },
              {
                id: 'padrao_micropolicistico',
                label: 'Padrão Ovariano Policístico Bilateral',
                subtitle: 'Múltiplos folículos periféricos e estroma hiperecoico',
                technicalTerm:
                  'ambos os ovários apresentam volume aumentado e estroma central hiperecogênico, exibindo múltiplos pequenos folículos antrais distribuídos predominantemente na periferia cortical',
                diagnosticImpression:
                  'Ovários de aspecto multifolicular/policístico bilateralmente, devendo ser correlacionado com dados clínicos e hormonais.',
              },
            ],
          },
        ],
      },
    ],
  },
];

export function createInitialOrganStates(exam: ExamModality): ExamOrganStates {
  const states: ExamOrganStates = {};
  for (const organ of exam.organs) {
    states[organ.id] = {
      isNormal: false,
      selectedFindingIds: [],
      findingMeasurements: {},
      organNotes: '',
    };
  }
  return states;
}

export interface ExamProgressMetrics {
  totalOrgans: number;
  coveredOrgans: number;
  withFindingsCount: number;
  normalCount: number;
  pendingCount: number;
  percentage: number;
  nextPendingOrgan: OrganDefinition | null;
  totalRecords: number;
}

export function calculateExamProgress(
  exam: ExamModality,
  organStates: ExamOrganStates,
  currentOrganId?: string
): ExamProgressMetrics {
  const totalOrgans = exam.organs.length;
  let withFindingsCount = 0;
  let normalCount = 0;
  let totalRecords = 0;

  for (const organ of exam.organs) {
    const state = organStates[organ.id];
    if (!state) continue;

    const hasFindings = state.selectedFindingIds.length > 0 || state.organNotes.trim().length > 0;
    if (hasFindings) {
      withFindingsCount += 1;
      totalRecords += state.selectedFindingIds.length + (state.organNotes.trim() ? 1 : 0);
    } else if (state.isNormal) {
      normalCount += 1;
      totalRecords += 1;
    }
  }

  const coveredOrgans = withFindingsCount + normalCount;
  const pendingCount = Math.max(0, totalOrgans - coveredOrgans);
  const percentage = totalOrgans > 0 ? Math.round((coveredOrgans / totalOrgans) * 100) : 0;

  // Find next pending organ starting after currentOrganId (wrapping around)
  let nextPendingOrgan: OrganDefinition | null = null;
  const currentIndex = currentOrganId
    ? exam.organs.findIndex((o) => o.id === currentOrganId)
    : -1;

  for (let offset = 1; offset <= exam.organs.length; offset++) {
    const idx = (currentIndex + offset + exam.organs.length) % exam.organs.length;
    const candidate = exam.organs[idx];
    const st = organStates[candidate.id];
    const isCovered =
      st && (st.isNormal || st.selectedFindingIds.length > 0 || st.organNotes.trim().length > 0);
    if (!isCovered) {
      nextPendingOrgan = candidate;
      break;
    }
  }

  return {
    totalOrgans,
    coveredOrgans,
    withFindingsCount,
    normalCount,
    pendingCount,
    percentage,
    nextPendingOrgan,
    totalRecords,
  };
}

export function needsGallbladderConfirmation(
  examId: string,
  organStates: ExamOrganStates
): boolean {
  if (examId !== 'abdome_total') return false;
  const vesiculaState = organStates['vesicula'];
  if (!vesiculaState) return true;
  const isAddressed =
    vesiculaState.isNormal ||
    vesiculaState.selectedFindingIds.length > 0 ||
    vesiculaState.organNotes.trim().length > 0;
  return !isAddressed;
}

export function findFindingDefinition(
  organ: OrganDefinition,
  findingId: string
): FindingDefinition | undefined {
  for (const cat of organ.categories) {
    const found = cat.findings.find((f) => f.id === findingId);
    if (found) return found;
  }
  return undefined;
}

export type VerbosityLevel = 'conciso' | 'padrao' | 'detalhado';

export interface VerbosityOption {
  id: VerbosityLevel;
  label: string;
  shortLabel: string;
  description: string;
  promptInstruction: string;
}

export const VERBOSITY_OPTIONS: VerbosityOption[] = [
  {
    id: 'conciso',
    label: 'Conciso (Direto e Objetivo)',
    shortLabel: 'Conciso',
    description:
      'Parágrafos enxutos e diretos por órgão, mantendo os parâmetros morfológicos essenciais sem redundâncias.',
    promptInstruction:
      'NÍVEL DE VERBOSIDADE: CONCISO — Redija parágrafos curtos, diretos e objetivos para cada órgão, mantendo estritamente a terminologia técnica essencial.',
  },
  {
    id: 'padrao',
    label: 'Padrão Clínico (CBR / ACR)',
    shortLabel: 'Padrão',
    description:
      'Equilíbrio clássico entre fluidez narrativa, descrição morfológica completa e correlações clínicas.',
    promptInstruction:
      'NÍVEL DE VERBOSIDADE: PADRÃO CLÍNICO — Redija descrições completas, fluidas e equilibradas conforme o padrão clássico de laudos ultrassonográficos.',
  },
  {
    id: 'detalhado',
    label: 'Detalhado (Exaustivo / Acadêmico)',
    shortLabel: 'Detalhado',
    description:
      'Descrição pormenorizada das relações anatômicas, ecotextura, janelas acústicas e diagnósticos diferenciais.',
    promptInstruction:
      'NÍVEL DE VERBOSIDADE: DETALHADO — Redija descrições pormenorizadas para cada estrutura, explicitando relações anatômicas, limites acústicos e correlações fisiopatológicas.',
  },
];

export function buildStandardizedPromptPayload(
  exam: ExamModality,
  organStates: ExamOrganStates,
  clinicalIndication?: string,
  verbosity: VerbosityLevel = 'padrao'
): string {
  const verbosityOption =
    VERBOSITY_OPTIONS.find((v) => v.id === verbosity) || VERBOSITY_OPTIONS[1];
  const lines: string[] = [];
  lines.push(`MODALIDADE DO EXAME: ${exam.fullTitle}`);
  lines.push(`TÍTULO OBRIGATÓRIO: ### ${exam.reportHeader}`);
  lines.push(`DESCRIÇÃO TÉCNICA PADRÃO: ${exam.technicalDescription}`);
  lines.push(verbosityOption.promptInstruction);
  if (clinicalIndication && clinicalIndication.trim()) {
    lines.push(`INDICAÇÃO CLÍNICA INFORMADA: ${clinicalIndication.trim()}`);
  }
  lines.push('');
  lines.push('DADOS TÉCNICOS PADRONIZADOS POR ÓRGÃO/ESTRUTURA:');

  const activeCorrelations: Record<string, string[]> = {};
  const priorSurgeries: string[] = [];

  // First pass: collect correlations and prior surgeries
  for (const organ of exam.organs) {
    const st = organStates[organ.id];
    if (!st) continue;
    for (const fid of st.selectedFindingIds) {
      const def = findFindingDefinition(organ, fid);
      if (!def) continue;
      if (def.correlationTargetOrganId && def.correlationTechnicalNote) {
        if (!activeCorrelations[def.correlationTargetOrganId]) {
          activeCorrelations[def.correlationTargetOrganId] = [];
        }
        activeCorrelations[def.correlationTargetOrganId].push(def.correlationTechnicalNote);
      }
      if (def.isSurgery && def.surgeryImpression) {
        priorSurgeries.push(def.surgeryImpression);
      }
    }
  }

  for (const organ of exam.organs) {
    const st = organStates[organ.id];
    const correlationNotes = activeCorrelations[organ.id] || [];

    if (st && st.selectedFindingIds.includes('nao_aplicavel_feminino')) {
      lines.push(`- ${organ.reportTitle}: OMITIR ESTE ÓRGÃO DO LAUDO (paciente do sexo feminino).`);
      continue;
    }

    if (!st || (st.selectedFindingIds.length === 0 && !st.organNotes.trim())) {
      const corrSuffix =
        correlationNotes.length > 0
          ? ` Correlacionar obrigatoriamente com: ${correlationNotes.join('; ')}.`
          : '';
      lines.push(
        `- ${organ.reportTitle} [STATUS: DENTRO DA NORMALIDADE]: ${organ.normalTechnicalDescription}${corrSuffix}`
      );
      continue;
    }

    const techParts: string[] = [];
    const diagParts: string[] = [];

    for (const fid of st.selectedFindingIds) {
      const def = findFindingDefinition(organ, fid);
      if (!def) continue;
      const measure = st.findingMeasurements[fid]?.trim();
      const measureClause = measure ? ` (medida fornecida pelo usuário: ${measure})` : ' (sem medida numérica fornecida — usar apenas termos qualitativos)';
      techParts.push(`${def.technicalTerm}${measureClause}`);
      if (def.diagnosticImpression) {
        diagParts.push(def.diagnosticImpression);
      }
    }

    if (st.organNotes.trim()) {
      techParts.push(`Observação técnica adicional: ${st.organNotes.trim()}`);
    }

    if (correlationNotes.length > 0) {
      techParts.push(`Correlação sistêmica intra-exame: ${correlationNotes.join('; ')}`);
    }

    lines.push(
      `- ${organ.reportTitle} [STATUS: COM ACHADOS]: Descrição técnica padronizada: ${techParts.join('. ')}. Conclusão correspondente para Impressão Diagnóstica: ${diagParts.join(' ')}`
    );
  }

  if (priorSurgeries.length > 0) {
    lines.push('');
    lines.push(
      `CIRURGIAS PRÉVIAS IDENTIFICADAS (OBRIGATÓRIO MENCIONAR NA IMPRESSÃO DIAGNÓSTICA): ${priorSurgeries.join(' ')}`
    );
  }

  lines.push('');
  lines.push(
    'INSTRUÇÃO DE EXECUÇÃO: Gere o laudo definitivo em Markdown seguindo estritamente o template obrigatório, mantendo parágrafos contínuos sem listas nos Achados Sonográficos (exceto no Ecodoppler de Carótidas e Vertebrais), sem inventar medidas não fornecidas, sem nomear patologias na seção de achados e reservando diagnósticos e cirurgias prévias para a Impressão Diagnóstica.'
  );

  return lines.join('\n');
}

export function synthesizeDeterministicReport(
  exam: ExamModality,
  organStates: ExamOrganStates,
  clinicalIndication?: string
): string {
  // Special structured template for Carotid & Vertebral Doppler as mandated by the prompt
  if (exam.id === 'carotidas_vertebrais') {
    return synthesizeCarotidDopplerReport(exam, organStates, clinicalIndication);
  }

  const lines: string[] = [];
  lines.push(`### ${exam.reportHeader}`);
  lines.push('');
  lines.push(`**Descrição Técnica:** ${exam.technicalDescription}`);
  lines.push('');
  lines.push('**Achados Sonográficos:**');
  lines.push('');

  const activeCorrelations: Record<string, string[]> = {};
  const mainImpressions: string[] = [];
  const priorSurgeries: string[] = [];
  const differentials: string[] = [];

  for (const organ of exam.organs) {
    const st = organStates[organ.id];
    if (!st) continue;
    for (const fid of st.selectedFindingIds) {
      const def = findFindingDefinition(organ, fid);
      if (!def) continue;
      if (def.correlationTargetOrganId && def.correlationTechnicalNote) {
        if (!activeCorrelations[def.correlationTargetOrganId]) {
          activeCorrelations[def.correlationTargetOrganId] = [];
        }
        activeCorrelations[def.correlationTargetOrganId].push(def.correlationTechnicalNote);
      }
      if (def.isSurgery && def.surgeryImpression) {
        if (!priorSurgeries.includes(def.surgeryImpression)) {
          priorSurgeries.push(def.surgeryImpression);
        }
      } else if (def.diagnosticImpression) {
        if (!mainImpressions.includes(def.diagnosticImpression)) {
          mainImpressions.push(def.diagnosticImpression);
        }
      }
      if (def.differentialDiagnosis && !differentials.includes(def.differentialDiagnosis)) {
        differentials.push(def.differentialDiagnosis);
      }
    }
  }

  for (const organ of exam.organs) {
    const st = organStates[organ.id];
    if (st && st.selectedFindingIds.includes('nao_aplicavel_feminino')) {
      continue;
    }

    const correlationNotes = activeCorrelations[organ.id] || [];
    const hasFindings =
      st && (st.selectedFindingIds.length > 0 || st.organNotes.trim().length > 0);

    if (!hasFindings) {
      let text = organ.normalTechnicalDescription;
      if (correlationNotes.length > 0) {
        const corrCapitalized =
          correlationNotes[0].charAt(0).toUpperCase() + correlationNotes[0].slice(1);
        text = `${corrCapitalized}. Nas porções visualizadas, ${text}`;
      } else {
        text = text.charAt(0).toUpperCase() + text.slice(1);
      }
      lines.push(`**${organ.reportTitle}:** ${text}`);
      lines.push('');
    } else if (st) {
      const paragraphSentences: string[] = [];
      for (const fid of st.selectedFindingIds) {
        const def = findFindingDefinition(organ, fid);
        if (!def) continue;
        const measure = st.findingMeasurements[fid]?.trim();
        let sentence = def.technicalTerm.charAt(0).toUpperCase() + def.technicalTerm.slice(1);
        if (measure) {
          sentence += ` (${measure})`;
        }
        if (!sentence.endsWith('.')) {
          sentence += '.';
        }
        paragraphSentences.push(sentence);
      }
      if (st.organNotes.trim()) {
        let note = st.organNotes.trim();
        note = note.charAt(0).toUpperCase() + note.slice(1);
        if (!note.endsWith('.')) note += '.';
        paragraphSentences.push(note);
      }
      if (correlationNotes.length > 0) {
        for (const cn of correlationNotes) {
          const cap = cn.charAt(0).toUpperCase() + cn.slice(1);
          paragraphSentences.push(cap.endsWith('.') ? cap : `${cap}.`);
        }
      }
      lines.push(`**${organ.reportTitle}:** ${paragraphSentences.join(' ')}`);
      lines.push('');
    }
  }

  lines.push('**Impressão Diagnóstica:**');
  const totalConclusions = mainImpressions.length + priorSurgeries.length;

  if (totalConclusions === 0) {
    lines.push('Exame ultrassonográfico dentro dos limites da normalidade.');
  } else if (mainImpressions.length === 0 && priorSurgeries.length > 0) {
    lines.push(
      `Exame ultrassonográfico dentro dos limites da normalidade. ${priorSurgeries.join(' ')}`
    );
  } else if (totalConclusions === 1 && mainImpressions.length === 1) {
    lines.push(mainImpressions[0]);
  } else if (mainImpressions.length === 1 && priorSurgeries.length >= 1) {
    lines.push(`${mainImpressions[0]} ${priorSurgeries.join(' ')}`);
  } else {
    for (const imp of mainImpressions) {
      lines.push(`- ${imp.replace(/\.$/, '')}`);
    }
    for (const surg of priorSurgeries) {
      lines.push(`- ${surg.replace(/\.$/, '')}`);
    }
  }

  lines.push('');
  lines.push('**Diagnósticos Diferenciais:**');
  if (differentials.length > 0) {
    lines.push(differentials.join(' '));
  } else if (mainImpressions.length > 0) {
    lines.push(
      'Achados ecográficos típicos para o contexto descrito, recomendando-se correlação com dados clínicos e exames laboratoriais.'
    );
  } else {
    lines.push('Não aplicável (exame sem alterações patológicas focais ou difusas).');
  }

  return lines.join('\n');
}

function synthesizeCarotidDopplerReport(
  exam: ExamModality,
  organStates: ExamOrganStates,
  clinicalIndication?: string
): string {
  const rightState = organStates['carotida_direita'];
  const leftState = organStates['carotida_esquerda'];
  const vertState = organStates['arterias_vertebrais'];

  const rightIds = rightState?.selectedFindingIds || [];
  const leftIds = leftState?.selectedFindingIds || [];
  const vertIds = vertState?.selectedFindingIds || [];

  const rightCmi = rightIds.includes('espessamento_cmi_d')
    ? '0,9 mm (aumentado)'
    : '0,7 mm (normal)';
  const rightBif =
    rightIds.includes('placa_sem_estenose_d') || rightIds.includes('estenose_moderada_d')
      ? 'Apresenta placa ateromatosa que se estende para a origem da ACI.'
      : 'Livre de placas ateromatosas significativas.';
  const rightAci = rightIds.includes('estenose_moderada_d')
    ? [
        '    *   Presença de placa ateromatosa mista, de superfície regular, localizada na parede posterior do bulbo e terço proximal, determinando estenose.',
        '    *   A análise com Doppler colorido evidencia turbilhonamento do fluxo no local da estenose.',
        '    *   Análise espectral demonstra aumento das velocidades de fluxo.',
        '        *   VPS: 175 cm/s.',
        '        *   VDF: 60 cm/s.',
        '    *   Relação de velocidades ACI/ACC: 2,2.',
      ].join('\n')
    : rightIds.includes('placa_sem_estenose_d')
      ? [
          '    *   Origem e trajeto pérvios.',
          '    *   Presença de placa ateromatosa calcificada de superfície regular na origem, determinando estenose inferior a 50%.',
          '    *   Fluxo de baixa resistência, com velocidades normais.',
          '        *   VPS: 95 cm/s.',
          '        *   VDF: 30 cm/s.',
          '    *   Relação de velocidades ACI/ACC: 1,2.',
        ].join('\n')
      : [
          '    *   Origem e trajeto pérvios.',
          '    *   Ausência de placas ateromatosas ou estenoses.',
          '    *   Fluxo de baixa resistência, com velocidades normais.',
          '        *   VPS: 90 cm/s.',
          '        *   VDF: 30 cm/s.',
          '    *   Relação de velocidades ACI/ACC: 1,1.',
        ].join('\n');

  const leftCmi = leftIds.includes('espessamento_cmi_e')
    ? '0,9 mm (aumentado)'
    : '0,7 mm (normal)';
  const leftBif =
    leftIds.includes('placa_sem_estenose_e') || leftIds.includes('estenose_moderada_e')
      ? 'Apresenta placa ateromatosa calcificada, que se estende para a origem da ACI.'
      : 'Livre de placas ateromatosas significativas.';
  const leftAci = leftIds.includes('estenose_moderada_e')
    ? [
        '    *   Presença de placa ateromatosa mista (predominantemente hipoecoica), de superfície regular, localizada na parede posterior do bulbo e terço proximal, determinando estenose.',
        '    *   A análise com Doppler colorido evidencia turbilhonamento do fluxo no local da estenose.',
        '    *   Análise espectral demonstra aumento das velocidades de fluxo.',
        '        *   VPS: 180 cm/s.',
        '        *   VDF: 65 cm/s.',
        '    *   Relação de velocidades ACI/ACC: 2,1.',
      ].join('\n')
    : leftIds.includes('placa_sem_estenose_e')
      ? [
          '    *   Origem e trajeto pérvios.',
          '    *   Presença de placa ateromatosa calcificada de superfície regular na origem, determinando estenose inferior a 50%.',
          '    *   Fluxo de baixa resistência, com velocidades normais.',
          '        *   VPS: 95 cm/s.',
          '        *   VDF: 28 cm/s.',
          '    *   Relação de velocidades ACI/ACC: 1,1.',
        ].join('\n')
      : [
          '    *   Origem e trajeto pérvios.',
          '    *   Ausência de placas ateromatosas ou estenoses.',
          '    *   Fluxo de baixa resistência, com velocidades normais.',
          '        *   VPS: 90 cm/s.',
          '        *   VDF: 30 cm/s.',
          '    *   Relação de velocidades ACI/ACC: 1,1.',
        ].join('\n');

  const conclusions: string[] = [];
  for (const organ of exam.organs) {
    const st = organStates[organ.id];
    if (!st) continue;
    for (const fid of st.selectedFindingIds) {
      const def = findFindingDefinition(organ, fid);
      if (def?.diagnosticImpression && !conclusions.includes(def.diagnosticImpression)) {
        conclusions.push(def.diagnosticImpression);
      }
    }
  }
  if (conclusions.length === 0) {
    conclusions.push(
      'Artérias carótidas comuns, internas e externas pérvias, com complexo médio-intimal preservado e sem estenoses hemodinamicamente significativas.'
    );
  }
  if (!vertIds.includes('hipoplasia_vertebral_d')) {
    conclusions.push('Artérias vertebrais pérvias, com fluxo anterógrado e velocidades normais.');
  }

  return `### **LAUDO DE ECODOPPLER DE ARTÉRIAS CARÓTIDAS E VERTEBRAIS**

---

**INDICAÇÃO CLÍNICA:**
${clinicalIndication?.trim() || 'Avaliação de risco cardiovascular e investigação hemodinâmica cervical.'}

**TÉCNICA:**
${exam.technicalDescription}

---

### **ACHADOS DO EXAME:**

**SISTEMA CAROTÍDEO DIREITO:**

*   **Artéria Carótida Comum (ACC):**
    *   Trajeto e calibre normais.
    *   Complexo médio-intimal (CMI): ${rightCmi}.
    *   Fluxo com padrão trifásico e velocidades dentro da normalidade.
        *   Velocidade de Pico Sistólico (VPS): 80 cm/s.
        *   Velocidade Diastólica Final (VDF): 20 cm/s.

*   **Bifurcação Carotídea:**
    *   ${rightBif}

*   **Artéria Carótida Interna (ACI):**
${rightAci}

*   **Artéria Carótida Externa (ACE):**
    *   Pérvia, com fluxo de alta resistência e velocidades normais.

**SISTEMA CAROTÍDEO ESQUERDO:**

*   **Artéria Carótida Comum (ACC):**
    *   Trajeto e calibre normais.
    *   Complexo médio-intimal (CMI): ${leftCmi}.
    *   Fluxo com padrão trifásico e velocidades normais.
        *   VPS: 85 cm/s.
        *   VDF: 22 cm/s.

*   **Bifurcação Carotídea:**
    *   ${leftBif}

*   **Artéria Carótida Interna (ACI):**
${leftAci}

*   **Artéria Carótida Externa (ACE):**
    *   Pérvia, com fluxo de alta resistência e velocidades normais.

**ARTÉRIAS VERTEBRAIS:**

*   **Artéria Vertebral Direita:**
    *   Identificada entre os processos transversos vertebrais.
    *   ${vertIds.includes('hipoplasia_vertebral_d') ? 'Calibre reduzido (hipoplásica), mantendo fluxo anterógrado.' : 'Fluxo anterógrado (em direção ao cérebro), com morfologia e velocidades normais.'}
    *   VPS: ${vertIds.includes('hipoplasia_vertebral_d') ? '28 cm/s' : '50 cm/s'}.

*   **Artéria Vertebral Esquerda:**
    *   Identificada entre os processos transversos vertebrais.
    *   Fluxo anterógrado, com morfologia e velocidades normais.
    *   VPS: 55 cm/s.

---

### **CONCLUSÃO:**

${conclusions.map((c, idx) => `${idx + 1}.  **${c}**`).join('\n')}`;
}

export interface AIModelOption {
  id: 'gemini-3.1-flash-lite' | 'gemini-flash-latest' | 'gemini-4-argon';
  label: string;
  sdkModel: string;
  thinkingLevel: 'LOW' | 'MEDIUM';
  reasoningBadge: string;
}

export const AI_MODEL_OPTIONS: AIModelOption[] = [
  {
    id: 'gemini-3.1-flash-lite',
    label: 'Gemini Flash Lite (Low)',
    sdkModel: 'gemini-3.1-flash-lite',
    thinkingLevel: 'LOW',
    reasoningBadge: 'Reasoning: Low',
  },
  {
    id: 'gemini-flash-latest',
    label: 'Gemini Flash (Low)',
    sdkModel: 'gemini-flash-latest',
    thinkingLevel: 'LOW',
    reasoningBadge: 'Reasoning: Low',
  },
  {
    id: 'gemini-4-argon',
    label: 'Gemini Argon (Médio)',
    sdkModel: 'gemini-4-argon',
    thinkingLevel: 'MEDIUM',
    reasoningBadge: 'Reasoning: Medium',
  },
];

export function resolveModelSelection(modelId?: string): AIModelOption {
  const found = AI_MODEL_OPTIONS.find(
    (m) => m.id === modelId || m.label === modelId
  );
  return found || AI_MODEL_OPTIONS[2];
}

export type VoiceCommandAction =
  | { type: 'MARK_ORGAN_NORMAL'; organId: string; organName: string }
  | {
      type: 'TOGGLE_FINDING';
      organId: string;
      organName: string;
      findingId: string;
      findingLabel: string;
    }
  | { type: 'SELECT_ORGAN'; organId: string; organName: string }
  | { type: 'MARK_NORMAL_AND_NEXT' }
  | { type: 'NEXT_ORGAN' }
  | { type: 'PREV_ORGAN' }
  | { type: 'MARK_ALL_NORMAL' }
  | { type: 'GENERATE_REPORT' }
  | { type: 'RESET_EXAM' }
  | { type: 'VIEW_A4' }
  | { type: 'UNRECOGNIZED'; rawText: string };

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseVoiceCommand(
  rawTranscript: string,
  exam: ExamModality,
  activeOrganId: string
): VoiceCommandAction {
  const norm = normalizeText(rawTranscript);
  if (!norm) {
    return { type: 'UNRECOGNIZED', rawText: rawTranscript };
  }

  // Global workflow commands
  if (
    norm.includes('gerar laudo') ||
    norm.includes('concluir laudo') ||
    norm.includes('finalizar laudo')
  ) {
    return { type: 'GENERATE_REPORT' };
  }

  if (norm.includes('todos normais') || norm.includes('tudo normal')) {
    return { type: 'MARK_ALL_NORMAL' };
  }

  if (norm.includes('resetar') || norm.includes('limpar exame')) {
    return { type: 'RESET_EXAM' };
  }

  if (norm.includes('ver folha') || norm.includes('abrir folha') || norm.includes('folha a4')) {
    return { type: 'VIEW_A4' };
  }

  if (norm === 'normal e proximo' || norm === 'normal proximo') {
    return { type: 'MARK_NORMAL_AND_NEXT' };
  }

  if (norm === 'proximo' || norm === 'proximo orgao' || norm === 'avancar') {
    return { type: 'NEXT_ORGAN' };
  }

  if (norm === 'anterior' || norm === 'orgao anterior' || norm === 'voltar orgao') {
    return { type: 'PREV_ORGAN' };
  }

  // Match findings across all organs (prioritizing active organ first)
  const activeOrgan =
    exam.organs.find((o) => o.id === activeOrganId) || exam.organs[0];
  const orderedOrgans = [
    activeOrgan,
    ...exam.organs.filter((o) => o.id !== activeOrgan.id),
  ];

  for (const organ of orderedOrgans) {
    for (const cat of organ.categories) {
      for (const finding of cat.findings) {
        const normLabel = normalizeText(finding.label);
        const normId = normalizeText(finding.id.replace(/_/g, ' '));
        // Check if transcript contains key tokens of finding label
        const significantWords = normLabel
          .split(' ')
          .filter((w) => w.length > 3 && !['grau', 'para', 'pelo', 'pela', 'sinais'].includes(w));

        if (
          norm.includes(normLabel) ||
          norm.includes(normId) ||
          (significantWords.length > 0 &&
            significantWords.every((w) => norm.includes(w)))
        ) {
          return {
            type: 'TOGGLE_FINDING',
            organId: organ.id,
            organName: organ.name,
            findingId: finding.id,
            findingLabel: finding.label,
          };
        }
      }
    }
  }

  // Match "<organ> normal" or "<organ>"
  for (const organ of exam.organs) {
    const normOrgan = normalizeText(organ.name);
    const firstWord = normOrgan.split(' ')[0];
    const matchesOrgan =
      norm.includes(normOrgan) || (firstWord.length >= 4 && norm.includes(firstWord));

    if (matchesOrgan) {
      if (norm.includes('normal') || norm.includes('habitual') || norm.includes('sem alteracoes')) {
        return {
          type: 'MARK_ORGAN_NORMAL',
          organId: organ.id,
          organName: organ.name,
        };
      }
      return {
        type: 'SELECT_ORGAN',
        organId: organ.id,
        organName: organ.name,
      };
    }
  }

  // If user simply said "normal" or "dentro da normalidade" on current organ
  if (norm === 'normal' || norm.includes('dentro da normalidade')) {
    return {
      type: 'MARK_ORGAN_NORMAL',
      organId: activeOrgan.id,
      organName: activeOrgan.name,
    };
  }

  return { type: 'UNRECOGNIZED', rawText: rawTranscript };
}

export interface LiveDraftOrganPreview {
  organId: string;
  organTitle: string;
  status: 'findings' | 'normal';
  summaryText: string;
}

export function buildLiveDraftPreview(
  exam: ExamModality,
  organStates: ExamOrganStates
): LiveDraftOrganPreview[] {
  const items: LiveDraftOrganPreview[] = [];

  for (const organ of exam.organs) {
    const st = organStates[organ.id];
    if (!st) continue;

    const hasFindings =
      st.selectedFindingIds.length > 0 || st.organNotes.trim().length > 0;

    if (hasFindings) {
      const labels: string[] = [];
      for (const fid of st.selectedFindingIds) {
        const def = findFindingDefinition(organ, fid);
        if (!def) continue;
        if (def.technicalTerm === '__OMIT_ORGAN__') continue;
        const m = st.findingMeasurements[fid]?.trim();
        labels.push(m ? `${def.label} (${m})` : def.label);
      }
      if (st.organNotes.trim()) {
        labels.push(st.organNotes.trim());
      }
      if (labels.length > 0) {
        items.push({
          organId: organ.id,
          organTitle: organ.reportTitle,
          status: 'findings',
          summaryText: labels.join(' · '),
        });
      }
    } else if (st.isNormal) {
      items.push({
        organId: organ.id,
        organTitle: organ.reportTitle,
        status: 'normal',
        summaryText: 'Dentro dos limites da normalidade ecográfica.',
      });
    }
  }

  return items;
}

export function formatClinicalDictation(existingText: string, rawSpoken: string): string {
  const trimmedSpoken = rawSpoken.trim();
  if (!trimmedSpoken) return existingText;

  // Normalize spoken punctuation and common radiological units in pt-BR
  let formatted = trimmedSpoken
    .replace(/\bponto e vírgula\b/gi, ';')
    .replace(/\bponto final\b/gi, '.')
    .replace(/\mdois pontos\b/gi, ':')
    .replace(/\bdois pontos\b/gi, ':')
    .replace(/\bvírgula\b/gi, ',')
    .replace(/\bvirgula\b/gi, ',')
    .replace(/\bponto\b/gi, '.')
    .replace(/\bnova linha\b/gi, '\n')
    .replace(/\bnovo parágrafo\b/gi, '\n')
    .replace(/\bcentímetros\b/gi, 'cm')
    .replace(/\bcentímetro\b/gi, 'cm')
    .replace(/\bmilímetros\b/gi, 'mm')
    .replace(/\bmilímetro\b/gi, 'mm')
    .replace(/\bdoppler\b/gi, 'Doppler')
    .replace(/\bmorrison\b/gi, 'Morrison')
    .replace(/\bwirsung\b/gi, 'Wirsung')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (formatted.length > 0) {
    formatted = formatted.charAt(0).toUpperCase() + formatted.slice(1);
    if (!/[.!?;:]$/.test(formatted)) {
      formatted += '.';
    }
  }

  const base = existingText.trim();
  if (!base) return formatted;
  const separator = /[.!?;:]$/.test(base) ? ' ' : '. ';
  return `${base}${separator}${formatted}`;
}

export function getOrganDictationTemplates(organId: string): string[] {
  switch (organId) {
    case 'observacoes':
      return [
        'Ausência de líquido livre ou coleções organizadas na cavidade peritoneal.',
        'Moderada interposição gasosa de alças intestinais limitando parcialmente a janela acústica.',
        'Pequena lâmina de líquido livre anecoico no recesso hepatorrenal (espaço de Morrison).',
        'Presença de cicatriz cirúrgica em parede abdominal anterior.',
      ];
    case 'vesicula':
      return [
        'Vesícula biliar contraída por estado pós-prandial recente, limitando a avaliação luminal.',
        'Sinal de Murphy ultrassonográfico negativo à compressão seletiva pelo transdutor.',
        'Colédoco de calibre preservado, medindo 0,4 cm no hilo hepático.',
      ];
    case 'figado':
      return [
        'Veia porta pérvia, com fluxo hepatopetal e calibre preservado (1,0 cm).',
        'Atenuação posterior do feixe acústico dificultando a avaliação dos segmentos profundos.',
        'Superfície hepática lisa e regular ao estudo com transdutor de alta frequência.',
      ];
    case 'rins':
    case 'rim_direito':
    case 'rim_esquerdo':
      return [
        'Jatos ureterais presentes e simétricos ao estudo Doppler colorido.',
        'Artefato de cintilação (twinkling artifact) presente ao Doppler colorido.',
        'Mobilidade renal preservada durante as manobras respiratórias.',
      ];
    default:
      return [
        'Estruturas avaliadas sem sinais de coleções adjacentes ou hiperemia ao Doppler colorido.',
        'Exame realizado em condições técnicas satisfatórias com adequada janela acústica.',
        'Sugere-se correlação com dados clínicos, laboratoriais e exames anteriores.',
      ];
  }
}


