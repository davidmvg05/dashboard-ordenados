import type { AppLanguage } from '#shared/types'

export interface LanguageOption {
  code: AppLanguage
  label: string
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'de', label: 'DE' },
  { code: 'en', label: 'EN' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'pt', label: 'PT' }
]

export const INTL_LOCALES: Record<AppLanguage, string> = {
  de: 'de-DE',
  en: 'en-GB',
  es: 'es-ES',
  fr: 'fr-FR',
  pt: 'pt-PT'
}

export const MONTHS_FULL: Record<AppLanguage, readonly string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  fr: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
  pt: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
}

export const MONTHS_SHORT: Record<AppLanguage, readonly string[]> = {
  de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  fr: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
  pt: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
}

export interface TranslationMessages {
  // Common
  'common.cancel': string
  'common.save': string
  'common.saving': string
  'common.delete': string
  'common.close': string
  'common.done': string
  'common.errorTitle': string
  'common.desktopOnly': string
  'common.desktopOnlyDesc': string

  // Navigation & Titlebar
  'nav.skipToContent': string
  'nav.home': string
  'nav.dashboard': string
  'nav.folders': string
  'nav.noFolders': string
  'nav.createFolder': string
  'nav.collapseSidebar': string
  'nav.expandSidebar': string
  'nav.search': string
  'nav.searchPlaceholder': string
  'nav.searchAria': string
  'nav.searchModalTitle': string
  'nav.searchModalDesc': string
  'nav.searchInputPlaceholder': string
  'nav.appMenu': string
  'nav.openVaultFolder': string
  'nav.contact': string
  'nav.version': string
  'nav.checkForUpdates': string
  'nav.checkingForUpdates': string
  'nav.update': string
  'nav.accountMenu': string
  'nav.profile': string
  'nav.appearance': string
  'nav.light': string
  'nav.dark': string
  'nav.logoAlt': string
  'nav.expandOrCollapse': string
  'nav.folderActions': string
  'nav.mainAria': string

  // Search groups
  'search.actionsGroup': string
  'search.documentsGroup': string
  'search.foldersGroup': string
  'search.importPdfs': string
  'search.importPdfsDesc': string
  'search.createFolder': string
  'search.createFolderDesc': string
  'search.toggleTheme': string
  'search.switchToLight': string
  'search.switchToDark': string

  // Drag & drop overlay
  'drop.title': string
  'drop.subtitle': string

  // Dashboard
  'dashboard.title': string
  'dashboard.importPdfs': string
  'dashboard.summaryAria': string
  'dashboard.payslips': string
  'dashboard.years': string
  'dashboard.latestNet': string
  'dashboard.latestGross': string
  'dashboard.evolutionAria': string
  'dashboard.yearlySummaryAria': string
  'dashboard.emptyTitle': string
  'dashboard.emptyDesc': string
  'dashboard.emptyCta': string
  'dashboard.caption': string
  'dashboard.year': string
  'dashboard.totalGross': string
  'dashboard.totalNet': string
  'dashboard.open': string
  'dashboard.openYearAria': string

  // Chart
  'chart.title': string
  'chart.subtitle': string
  'chart.legendAria': string
  'chart.net': string
  'chart.gross': string
  'chart.emptyTitle': string
  'chart.emptyText': string
  'chart.svgAria': string

  // Folder page
  'folders.breadcrumbAria': string
  'folders.defaultTitle': string
  'folders.docsInFolderOne': string
  'folders.docsInFolderMany': string
  'folders.importHere': string
  'folders.documentsAria': string
  'folders.emptyTitle': string
  'folders.emptyDesc': string

  // Document list
  'docList.emptyTitle': string
  'docList.emptyDesc': string
  'docList.caption': string
  'docList.file': string
  'docList.period': string
  'docList.gross': string
  'docList.net': string
  'docList.actions': string
  'docList.learnedBadge': string
  'docList.learnedTitle': string
  'docList.open': string
  'docList.rename': string
  'docList.moveTo': string
  'docList.editMeta': string
  'docList.revealInFolder': string
  'docList.delete': string
  'docList.actionsFor': string
  'docList.listAria': string

  // Import modal
  'importModal.title': string
  'importModal.description': string
  'importModal.empty': string
  'importModal.statusPending': string
  'importModal.statusProcessing': string
  'importModal.statusDone': string
  'importModal.statusDuplicate': string
  'importModal.statusError': string
  'importModal.duplicateDesc': string
  'importModal.readError': string
  'importModal.importBatchError': string
  'importModal.importedOne': string
  'importModal.importedMany': string
  'importModal.importedDesc': string
  'importModal.done': string

  // Dialogs
  'dialogs.renameDocTitle': string
  'dialogs.renameDocLabel': string
  'dialogs.renameDocError': string
  'dialogs.moveDocTitle': string
  'dialogs.moveDocLabel': string
  'dialogs.moveDocPlaceholder': string
  'dialogs.moveDocError': string
  'dialogs.moveDocLearnTitle': string
  'dialogs.moveDocLearnDesc': string
  'dialogs.editMetaTitle': string
  'dialogs.year': string
  'dialogs.month': string
  'dialogs.docType': string
  'dialogs.grossAmount': string
  'dialogs.netAmount': string
  'dialogs.entity': string
  'dialogs.optional': string
  'dialogs.notes': string
  'dialogs.notesPlaceholder': string
  'dialogs.invalidGross': string
  'dialogs.invalidNet': string
  'dialogs.deleteDocTitle': string
  'dialogs.deleteDocConfirm': string
  'dialogs.deleteDocWarn': string
  'dialogs.createFolderTitle': string
  'dialogs.createFolderLabel': string
  'dialogs.createFolderPlaceholder': string
  'dialogs.createFolderError': string
  'dialogs.renameFolderTitle': string
  'dialogs.renameFolderLabel': string
  'dialogs.renameFolderCurrent': string
  'dialogs.renameFolderError': string
  'dialogs.deleteFolderTitle': string
  'dialogs.deleteFolderConfirm': string
  'dialogs.deleteFolderWarn': string
  'dialogs.genericError': string

  // Document types (display labels)
  'docType.salary': string
  'docType.holidayAllowance': string
  'docType.christmasAllowance': string
  'docType.other': string

  // Profile page
  'profile.title': string
  'profile.subtitle': string
  'profile.saveChanges': string
  'profile.nameLabel': string
  'profile.nameHint': string
  'profile.namePlaceholder': string
  'profile.nameRequired': string
  'profile.avatarLabel': string
  'profile.avatarHint': string
  'profile.choose': string
  'profile.optimizing': string
  'profile.useLogo': string
  'profile.invalidAvatar': string
  'profile.avatarProcessError': string
  'profile.appearanceLabel': string
  'profile.appearanceHint': string
  'profile.languageLabel': string
  'profile.languageHint': string
  'profile.vaultFolderLabel': string
  'profile.vaultFolderHint': string
  'profile.changeFolder': string
  'profile.changingFolder': string
  'profile.openFolder': string
  'profile.contactLabel': string
  'profile.contactHint': string
  'profile.contactAction': string

  // Contact modal
  'contact.title': string
  'contact.description': string
  'contact.emailLabel': string
  'contact.emailPlaceholder': string
  'contact.messageLabel': string
  'contact.messagePlaceholder': string
  'contact.privacyNote': string
  'contact.send': string
  'contact.sending': string
  'contact.successTitle': string
  'contact.successMessage': string
  'contact.errorInvalidEmail': string
  'contact.errorEmptyMessage': string
  'contact.errorMessageTooLong': string
  'contact.errorCooldown': string
  'contact.errorOffline': string
  'contact.errorTimeout': string
  'contact.errorGeneric': string
  'profile.savedTitle': string
  'profile.savedDesc': string
  'profile.folderChangedTitle': string
  'profile.folderChangedDesc': string
  'profile.folderChangedMigrated': string

  // Onboarding modal
  'onboarding.title': string
  'onboarding.subtitle': string
  'onboarding.languageLabel': string
  'onboarding.nameLabel': string
  'onboarding.namePlaceholder': string
  'onboarding.avatarLabel': string
  'onboarding.avatarHint': string
  'onboarding.appearanceLabel': string
  'onboarding.vaultFolderLabel': string
  'onboarding.vaultFolderHint': string
  'onboarding.chooseFolder': string
  'onboarding.finish': string
  'onboarding.finishing': string
  'onboarding.defaultUserName': string
  'onboarding.back': string
  'onboarding.next': string
  'onboarding.stepOf': string
  'onboarding.step0Title': string
  'onboarding.step0Subtitle': string
  'onboarding.step1Title': string
  'onboarding.step1Subtitle': string
  'onboarding.step2Title': string
  'onboarding.step2Subtitle': string
  'onboarding.step3Title': string
  'onboarding.step3Subtitle': string

  // Toasts & errors
  'toasts.vaultLoadError': string
  'toasts.folderCreated': string
  'toasts.folderRenamed': string
  'toasts.folderDeleted': string
  'toasts.fileRenamed': string
  'toasts.moveUndone': string
  'toasts.moveUndoneDesc': string
  'toasts.learnedRuleTitle': string
  'toasts.learnedRuleDesc': string
  'toasts.fileMoved': string
  'toasts.fileMovedDesc': string
  'toasts.undo': string
  'toasts.restored': string
  'toasts.metaUpdated': string
  'toasts.fileDeleted': string
  'toasts.fileDeletedDesc': string
  'toasts.ruleSaved': string
  'toasts.ruleDeleted': string
  'toasts.learnedRuleDeleted': string
  'toasts.settingsSaved': string
  'toasts.importCommitError': string
  'toasts.updateAvailableTitle': string
  'toasts.updateAvailableDesc': string
  'toasts.updateErrorTitle': string
  'toasts.updateInstallError': string
  'toasts.vaultChangeError': string
  'toasts.vaultPickError': string
}

export type MessageKey = keyof TranslationMessages

const pt: TranslationMessages = {
  'common.cancel': 'Cancelar',
  'common.save': 'Guardar',
  'common.saving': 'A guardar…',
  'common.delete': 'Eliminar',
  'common.close': 'Fechar',
  'common.done': 'Concluir',
  'common.errorTitle': 'Ocorreu um erro',
  'common.desktopOnly': 'Disponível na app desktop',
  'common.desktopOnlyDesc': 'A importação de PDFs requer a aplicação Electron.',

  'nav.skipToContent': 'Saltar para o conteúdo principal',
  'nav.home': 'Início',
  'nav.dashboard': 'Painel',
  'nav.folders': 'Pastas',
  'nav.noFolders': 'Nenhuma pasta criada.',
  'nav.createFolder': 'Criar nova pasta',
  'nav.collapseSidebar': 'Recolher barra lateral',
  'nav.expandSidebar': 'Expandir barra lateral',
  'nav.search': 'Pesquisar',
  'nav.searchPlaceholder': 'Pesquisar…',
  'nav.searchAria': 'Pesquisar folhas, pastas e ações (Ctrl+K)',
  'nav.searchModalTitle': 'Pesquisar no cofre',
  'nav.searchModalDesc': 'Pesquise folhas de ordenado, anos, pastas ou ações rápidas.',
  'nav.searchInputPlaceholder': 'Pesquisar folhas, pastas ou ações…',
  'nav.appMenu': 'Menu da aplicação',
  'nav.openVaultFolder': 'Abrir pasta dos vencimentos',
  'nav.contact': 'Contacto',
  'nav.version': 'Versão {version}',
  'nav.checkForUpdates': 'Verificação de Atualizações',
  'nav.checkingForUpdates': 'A verificar…',
  'nav.update': 'Atualizar',
  'nav.accountMenu': 'Menu da conta: {name}',
  'nav.profile': 'Perfil',
  'nav.appearance': 'Aspeto',
  'nav.light': 'Claro',
  'nav.dark': 'Escuro',
  'nav.logoAlt': 'Logotipo',
  'nav.expandOrCollapse': 'Expandir ou recolher {name}',
  'nav.folderActions': 'Ações para pasta {name}',
  'nav.mainAria': 'Navegação principal',

  'search.actionsGroup': 'Ações rápidas',
  'search.documentsGroup': 'Folhas',
  'search.foldersGroup': 'Pastas',
  'search.importPdfs': 'Importar PDFs',
  'search.importPdfsDesc': 'Selecionar e analisar folhas de ordenado',
  'search.createFolder': 'Criar pasta',
  'search.createFolderDesc': 'Adicionar nova pasta personalizada ao cofre',
  'search.toggleTheme': 'Alternar tema',
  'search.switchToLight': 'Mudar para modo claro',
  'search.switchToDark': 'Mudar para modo escuro',

  'drop.title': 'Largue os PDFs para importar',
  'drop.subtitle': 'Os ficheiros serão analisados e organizados no cofre local.',

  'dashboard.title': 'Painel',
  'dashboard.importPdfs': 'Importar PDFs',
  'dashboard.summaryAria': 'Resumo geral',
  'dashboard.payslips': 'Vencimentos',
  'dashboard.years': 'Anos',
  'dashboard.latestNet': 'Último líquido',
  'dashboard.latestGross': 'Último bruto',
  'dashboard.evolutionAria': 'Evolução salarial',
  'dashboard.yearlySummaryAria': 'Resumo por ano',
  'dashboard.emptyTitle': 'Ainda não tem folhas importadas',
  'dashboard.emptyDesc': 'Importe os seus recibos em PDF para começar.',
  'dashboard.emptyCta': 'Importar PDFs',
  'dashboard.caption': 'Resumo anual de vencimentos',
  'dashboard.year': 'Ano',
  'dashboard.totalGross': 'Total Bruto',
  'dashboard.totalNet': 'Total Líquido',
  'dashboard.open': 'Abrir',
  'dashboard.openYearAria': 'Abrir pasta do ano {year}',

  'chart.title': 'Evolução do ordenado',
  'chart.subtitle': 'Soma mensal dos valores lidos nos PDFs importados.',
  'chart.legendAria': 'Legenda do gráfico',
  'chart.net': 'Líquido',
  'chart.gross': 'Bruto',
  'chart.emptyTitle': 'Sem valores salariais registados',
  'chart.emptyText': 'Ao importar recibos em PDF, os valores líquido e bruto serão somados aqui por mês.',
  'chart.svgAria': 'Gráfico de evolução mensal do salário líquido e bruto',

  'folders.breadcrumbAria': 'Localização da pasta',
  'folders.defaultTitle': 'Pasta',
  'folders.docsInFolderOne': '{count} folha nesta pasta',
  'folders.docsInFolderMany': '{count} folhas nesta pasta',
  'folders.importHere': 'Importar para aqui',
  'folders.documentsAria': 'Documentos da pasta',
  'folders.emptyTitle': 'Esta pasta está vazia',
  'folders.emptyDesc': 'Importe PDFs ou arraste ficheiros de outras pastas para aqui.',

  'docList.emptyTitle': 'Nenhuma folha encontrada',
  'docList.emptyDesc': 'Importe PDFs ou ajuste os filtros de pesquisa para ver documentos aqui.',
  'docList.caption': 'Lista de folhas de ordenado e documentos',
  'docList.file': 'Ficheiro',
  'docList.period': 'Período',
  'docList.gross': 'Bruto',
  'docList.net': 'Líquido',
  'docList.actions': 'Ações',
  'docList.learnedBadge': 'Aprendida',
  'docList.learnedTitle': 'Encaminhado por regra aprendida',
  'docList.open': 'Abrir',
  'docList.rename': 'Renomear',
  'docList.moveTo': 'Mover para...',
  'docList.editMeta': 'Editar metadados',
  'docList.revealInFolder': 'Revelar na pasta',
  'docList.delete': 'Eliminar',
  'docList.actionsFor': 'Ações para {name}',
  'docList.listAria': 'Lista de folhas de ordenado',

  'importModal.title': 'Importação de PDFs',
  'importModal.description': 'Os ficheiros são analisados e organizados automaticamente no cofre local.',
  'importModal.empty': 'Nenhum ficheiro em processamento.',
  'importModal.statusPending': 'Em fila',
  'importModal.statusProcessing': 'A processar…',
  'importModal.statusDone': 'Importado com êxito',
  'importModal.statusDuplicate': 'Duplicado',
  'importModal.statusError': 'Erro',
  'importModal.duplicateDesc': 'Duplicado já existente no cofre.',
  'importModal.readError': 'Não foi possível ler o ficheiro PDF.',
  'importModal.importBatchError': 'Não foi possível importar os ficheiros PDF selecionados.',
  'importModal.importedOne': 'Folha importada',
  'importModal.importedMany': '{count} folhas importadas',
  'importModal.importedDesc': 'Os ficheiros foram organizados no cofre local.',
  'importModal.done': 'Concluir',

  'dialogs.renameDocTitle': 'Renomear ficheiro',
  'dialogs.renameDocLabel': 'Novo nome do ficheiro PDF',
  'dialogs.renameDocError': 'Introduza um nome válido.',
  'dialogs.moveDocTitle': 'Mover para pasta',
  'dialogs.moveDocLabel': 'Pasta de destino (existente ou nova)',
  'dialogs.moveDocPlaceholder': 'Ex.: 2025/04-Abril ou Despesas Médicas',
  'dialogs.moveDocError': 'Indique a pasta de destino.',
  'dialogs.moveDocLearnTitle': 'Aprender esta regra para futuros ficheiros semelhantes',
  'dialogs.moveDocLearnDesc': 'Da próxima vez que importar um recibo idêntico, a aplicação sugere esta pasta automaticamente.',
  'dialogs.editMetaTitle': 'Editar metadados',
  'dialogs.year': 'Ano',
  'dialogs.month': 'Mês',
  'dialogs.docType': 'Tipo de documento',
  'dialogs.grossAmount': 'Valor bruto (EUR)',
  'dialogs.netAmount': 'Valor líquido (EUR)',
  'dialogs.entity': 'Entidade',
  'dialogs.optional': 'Opcional',
  'dialogs.notes': 'Notas',
  'dialogs.notesPlaceholder': 'Notas internas opcionais',
  'dialogs.invalidGross': 'Valor bruto inválido.',
  'dialogs.invalidNet': 'Valor líquido inválido.',
  'dialogs.deleteDocTitle': 'Eliminar ficheiro',
  'dialogs.deleteDocConfirm': 'Tem a certeza de que pretende eliminar permanentemente o ficheiro:',
  'dialogs.deleteDocWarn': 'Esta ação remove o PDF do cofre local e não pode ser anulada.',
  'dialogs.createFolderTitle': 'Criar nova pasta',
  'dialogs.createFolderLabel': 'Nome ou caminho da pasta',
  'dialogs.createFolderPlaceholder': 'Ex: 2025 / Vencimentos 2025',
  'dialogs.createFolderError': 'Indique o nome da pasta.',
  'dialogs.renameFolderTitle': 'Renomear pasta',
  'dialogs.renameFolderLabel': 'Novo nome da pasta',
  'dialogs.renameFolderCurrent': 'Pasta atual: {path}',
  'dialogs.renameFolderError': 'Indique o novo nome da pasta.',
  'dialogs.deleteFolderTitle': 'Eliminar pasta',
  'dialogs.deleteFolderConfirm': 'Tem a certeza de que pretende eliminar a pasta {path}?',
  'dialogs.deleteFolderWarn': 'Certifique-se de que não existem ficheiros importantes nesta pasta antes de continuar.',
  'dialogs.genericError': 'Operação falhou. Tente novamente.',

  'docType.salary': 'Ordenado',
  'docType.holidayAllowance': 'Subsídio de Férias',
  'docType.christmasAllowance': 'Subsídio de Natal',
  'docType.other': 'Outro',

  'profile.title': 'Perfil',
  'profile.subtitle': 'Mostrado no rodapé da barra lateral. Todos os dados ficam guardados localmente.',
  'profile.saveChanges': 'Guardar alterações',
  'profile.nameLabel': 'Nome',
  'profile.nameHint': 'Primeiro e último nome exibidos no menu da conta.',
  'profile.namePlaceholder': 'Ex.: Ana Silva',
  'profile.nameRequired': 'Indique o seu nome.',
  'profile.avatarLabel': 'Avatar',
  'profile.avatarHint': 'JPG, PNG ou WebP até 10 MB.',
  'profile.choose': 'Escolher',
  'profile.optimizing': 'A otimizar…',
  'profile.useLogo': 'Logotipo',
  'profile.invalidAvatar': 'Formato inválido. Utilize JPG, PNG ou WebP.',
  'profile.avatarProcessError': 'Não foi possível processar a imagem.',
  'profile.appearanceLabel': 'Aspeto',
  'profile.appearanceHint': 'Escolha entre o modo claro e o modo escuro.',
  'profile.languageLabel': 'Língua',
  'profile.languageHint': 'Idioma da interface da aplicação.',
  'profile.vaultFolderLabel': 'Pasta dos recibos',
  'profile.vaultFolderHint': 'Localização onde os seus PDFs são guardados localmente.',
  'profile.changeFolder': 'Alterar pasta…',
  'profile.changingFolder': 'A alterar…',
  'profile.openFolder': 'Abrir pasta',
  'profile.contactLabel': 'Contacto',
  'profile.contactHint': 'Envie uma sugestão, dúvida ou reporte um problema.',
  'profile.contactAction': 'Enviar mensagem',

  'contact.title': 'Contacto',
  'contact.description': 'Envie uma sugestão, dúvida ou reporte um problema.',
  'contact.emailLabel': 'E-mail',
  'contact.emailPlaceholder': 'nome@exemplo.pt',
  'contact.messageLabel': 'Mensagem',
  'contact.messagePlaceholder': 'Escreva a sua mensagem (máximo 200 caracteres)…',
  'contact.privacyNote': 'Envio voluntário via Web3Forms. Nenhum ficheiro ou dado do cofre é enviado.',
  'contact.send': 'Enviar',
  'contact.sending': 'A enviar…',
  'contact.successTitle': 'Obrigado pelo contacto',
  'contact.successMessage': 'A sua mensagem foi enviada com sucesso.',
  'contact.errorInvalidEmail': 'Indique um endereço de e-mail válido.',
  'contact.errorEmptyMessage': 'Escreva uma mensagem antes de enviar.',
  'contact.errorMessageTooLong': 'A mensagem não pode ultrapassar 200 caracteres.',
  'contact.errorCooldown': 'Aguarde alguns segundos antes de enviar outra mensagem.',
  'contact.errorOffline': 'Sem ligação à internet. Verifique a ligação e tente novamente.',
  'contact.errorTimeout': 'O envio demorou demasiado tempo. Tente novamente.',
  'contact.errorGeneric': 'Não foi possível enviar a mensagem neste momento. Tente novamente mais tarde.',
  'profile.savedTitle': 'Perfil guardado',
  'profile.savedDesc': 'Os seus dados foram atualizados localmente.',
  'profile.folderChangedTitle': 'Pasta atualizada',
  'profile.folderChangedDesc': 'Nova localização: {path}',
  'profile.folderChangedMigrated': '{count} ficheiros migrados para {path}',

  'onboarding.title': 'Bem-vindo ao Ordenados',
  'onboarding.subtitle': 'Configure as suas preferências iniciais antes de começar.',
  'onboarding.languageLabel': 'Língua',
  'onboarding.nameLabel': 'Nome',
  'onboarding.namePlaceholder': 'Ex.: Ana Silva',
  'onboarding.avatarLabel': 'Avatar',
  'onboarding.avatarHint': 'JPG, PNG ou WebP até 10 MB.',
  'onboarding.appearanceLabel': 'Aspeto',
  'onboarding.vaultFolderLabel': 'Pasta dos recibos',
  'onboarding.vaultFolderHint': 'Escolha onde guardar os seus PDFs localmente (pode alterar mais tarde no Perfil).',
  'onboarding.chooseFolder': 'Alterar pasta…',
  'onboarding.finish': 'Concluir',
  'onboarding.finishing': 'A guardar…',
  'onboarding.defaultUserName': 'Utilizador Local',
  'onboarding.back': 'Anterior',
  'onboarding.next': 'Seguinte',
  'onboarding.stepOf': '{current} / {total}',
  'onboarding.step0Title': 'Escolha a sua língua',
  'onboarding.step0Subtitle': 'Selecione o idioma da interface. Pode alterar mais tarde.',
  'onboarding.step1Title': 'O seu perfil',
  'onboarding.step1Subtitle': 'Indique o seu nome e escolha um avatar ou mantenha o logotipo.',
  'onboarding.step2Title': 'Aspeto da aplicação',
  'onboarding.step2Subtitle': 'Escolha entre o tema claro e o tema escuro.',
  'onboarding.step3Title': 'Pasta dos recibos',
  'onboarding.step3Subtitle': 'Os seus PDFs são guardados apenas neste computador.',

  'toasts.vaultLoadError': 'Não foi possível carregar o cofre de documentos.',
  'toasts.folderCreated': 'Pasta criada',
  'toasts.folderRenamed': 'Pasta renomeada',
  'toasts.folderDeleted': 'Pasta eliminada',
  'toasts.fileRenamed': 'Ficheiro renomeado',
  'toasts.moveUndone': 'Movimento anulado',
  'toasts.moveUndoneDesc': 'O ficheiro e a regra foram restaurados.',
  'toasts.learnedRuleTitle': 'Regra de encaminhamento aprendida',
  'toasts.learnedRuleDesc': 'PDFs semelhantes serão sugeridos para "{folder}".',
  'toasts.fileMoved': 'Ficheiro movido',
  'toasts.fileMovedDesc': 'Movido para "{folder}".',
  'toasts.undo': 'Anular',
  'toasts.restored': 'Restaurado',
  'toasts.metaUpdated': 'Metadados atualizados',
  'toasts.fileDeleted': 'Folha eliminada',
  'toasts.fileDeletedDesc': 'O ficheiro foi removido do cofre local.',
  'toasts.ruleSaved': 'Regra guardada',
  'toasts.ruleDeleted': 'Regra eliminada',
  'toasts.learnedRuleDeleted': 'Regra aprendida removida',
  'toasts.settingsSaved': 'Definições guardadas',
  'toasts.importCommitError': 'Não foi possível concluir a importação dos PDFs.',
  'toasts.updateAvailableTitle': 'Nova versão disponível',
  'toasts.updateAvailableDesc': 'Versão {version} disponível para transferir.',
  'toasts.updateErrorTitle': 'Erro ao verificar atualizações',
  'toasts.updateInstallError': 'Não foi possível abrir a página de atualização.',
  'toasts.vaultChangeError': 'Não foi possível alterar a pasta dos recibos.',
  'toasts.vaultPickError': 'Não foi possível selecionar a pasta.'
}

const en: TranslationMessages = {
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'common.saving': 'Saving…',
  'common.delete': 'Delete',
  'common.close': 'Close',
  'common.done': 'Done',
  'common.errorTitle': 'An error occurred',
  'common.desktopOnly': 'Available in desktop app',
  'common.desktopOnlyDesc': 'Importing PDFs requires the Electron application.',

  'nav.skipToContent': 'Skip to main content',
  'nav.home': 'Home',
  'nav.dashboard': 'Dashboard',
  'nav.folders': 'Folders',
  'nav.noFolders': 'No folders created.',
  'nav.createFolder': 'Create new folder',
  'nav.collapseSidebar': 'Collapse sidebar',
  'nav.expandSidebar': 'Expand sidebar',
  'nav.search': 'Search',
  'nav.searchPlaceholder': 'Search…',
  'nav.searchAria': 'Search payslips, folders and actions (Ctrl+K)',
  'nav.searchModalTitle': 'Search vault',
  'nav.searchModalDesc': 'Search payslips, years, folders or quick actions.',
  'nav.searchInputPlaceholder': 'Search payslips, folders or actions…',
  'nav.appMenu': 'Application menu',
  'nav.openVaultFolder': 'Open payslips folder',
  'nav.contact': 'Contact',
  'nav.version': 'Version {version}',
  'nav.checkForUpdates': 'Check for Updates',
  'nav.checkingForUpdates': 'Checking…',
  'nav.update': 'Update',
  'nav.accountMenu': 'Account menu: {name}',
  'nav.profile': 'Profile',
  'nav.appearance': 'Appearance',
  'nav.light': 'Light',
  'nav.dark': 'Dark',
  'nav.logoAlt': 'Logo',
  'nav.expandOrCollapse': 'Expand or collapse {name}',
  'nav.folderActions': 'Actions for folder {name}',
  'nav.mainAria': 'Main navigation',

  'search.actionsGroup': 'Quick actions',
  'search.documentsGroup': 'Payslips',
  'search.foldersGroup': 'Folders',
  'search.importPdfs': 'Import PDFs',
  'search.importPdfsDesc': 'Select and analyse payslip PDFs',
  'search.createFolder': 'Create folder',
  'search.createFolderDesc': 'Add a new custom folder to the vault',
  'search.toggleTheme': 'Toggle theme',
  'search.switchToLight': 'Switch to light mode',
  'search.switchToDark': 'Switch to dark mode',

  'drop.title': 'Drop PDFs to import',
  'drop.subtitle': 'Files will be analysed and organised in the local vault.',

  'dashboard.title': 'Dashboard',
  'dashboard.importPdfs': 'Import PDFs',
  'dashboard.summaryAria': 'Summary',
  'dashboard.payslips': 'Payslips',
  'dashboard.years': 'Years',
  'dashboard.latestNet': 'Latest net',
  'dashboard.latestGross': 'Latest gross',
  'dashboard.evolutionAria': 'Salary evolution',
  'dashboard.yearlySummaryAria': 'Yearly summary',
  'dashboard.emptyTitle': 'No payslips imported yet',
  'dashboard.emptyDesc': 'Import your PDF payslips to get started.',
  'dashboard.emptyCta': 'Import PDFs',
  'dashboard.caption': 'Annual payslip summary',
  'dashboard.year': 'Year',
  'dashboard.totalGross': 'Total Gross',
  'dashboard.totalNet': 'Total Net',
  'dashboard.open': 'Open',
  'dashboard.openYearAria': 'Open folder for year {year}',

  'chart.title': 'Salary evolution',
  'chart.subtitle': 'Monthly sum of values read from imported PDFs.',
  'chart.legendAria': 'Chart legend',
  'chart.net': 'Net',
  'chart.gross': 'Gross',
  'chart.emptyTitle': 'No salary values recorded',
  'chart.emptyText': 'When you import PDF payslips, net and gross amounts will be summed here by month.',
  'chart.svgAria': 'Monthly net and gross salary evolution chart',

  'folders.breadcrumbAria': 'Folder location',
  'folders.defaultTitle': 'Folder',
  'folders.docsInFolderOne': '{count} payslip in this folder',
  'folders.docsInFolderMany': '{count} payslips in this folder',
  'folders.importHere': 'Import here',
  'folders.documentsAria': 'Folder documents',
  'folders.emptyTitle': 'This folder is empty',
  'folders.emptyDesc': 'Import PDFs or drag files from other folders here.',

  'docList.emptyTitle': 'No payslips found',
  'docList.emptyDesc': 'Import PDFs or adjust search filters to view documents here.',
  'docList.caption': 'List of payslips and documents',
  'docList.file': 'File',
  'docList.period': 'Period',
  'docList.gross': 'Gross',
  'docList.net': 'Net',
  'docList.actions': 'Actions',
  'docList.learnedBadge': 'Learned',
  'docList.learnedTitle': 'Routed by a learned rule',
  'docList.open': 'Open',
  'docList.rename': 'Rename',
  'docList.moveTo': 'Move to...',
  'docList.editMeta': 'Edit metadata',
  'docList.revealInFolder': 'Reveal in folder',
  'docList.delete': 'Delete',
  'docList.actionsFor': 'Actions for {name}',
  'docList.listAria': 'List of payslips',

  'importModal.title': 'PDF Import',
  'importModal.description': 'Files are analysed and organised automatically in the local vault.',
  'importModal.empty': 'No files being processed.',
  'importModal.statusPending': 'Queued',
  'importModal.statusProcessing': 'Processing…',
  'importModal.statusDone': 'Imported successfully',
  'importModal.statusDuplicate': 'Duplicate',
  'importModal.statusError': 'Error',
  'importModal.duplicateDesc': 'Duplicate already exists in the vault.',
  'importModal.readError': 'Could not read the PDF file.',
  'importModal.importBatchError': 'Could not import the selected PDF files.',
  'importModal.importedOne': 'Payslip imported',
  'importModal.importedMany': '{count} payslips imported',
  'importModal.importedDesc': 'Files were organised in the local vault.',
  'importModal.done': 'Done',

  'dialogs.renameDocTitle': 'Rename file',
  'dialogs.renameDocLabel': 'New PDF file name',
  'dialogs.renameDocError': 'Enter a valid name.',
  'dialogs.moveDocTitle': 'Move to folder',
  'dialogs.moveDocLabel': 'Destination folder (existing or new)',
  'dialogs.moveDocPlaceholder': 'E.g. 2025/04-April or Medical Expenses',
  'dialogs.moveDocError': 'Specify the destination folder.',
  'dialogs.moveDocLearnTitle': 'Learn this rule for similar future files',
  'dialogs.moveDocLearnDesc': 'Next time you import a similar payslip, the app will suggest this folder automatically.',
  'dialogs.editMetaTitle': 'Edit metadata',
  'dialogs.year': 'Year',
  'dialogs.month': 'Month',
  'dialogs.docType': 'Document type',
  'dialogs.grossAmount': 'Gross amount (EUR)',
  'dialogs.netAmount': 'Net amount (EUR)',
  'dialogs.entity': 'Entity',
  'dialogs.optional': 'Optional',
  'dialogs.notes': 'Notes',
  'dialogs.notesPlaceholder': 'Optional internal notes',
  'dialogs.invalidGross': 'Invalid gross amount.',
  'dialogs.invalidNet': 'Invalid net amount.',
  'dialogs.deleteDocTitle': 'Delete file',
  'dialogs.deleteDocConfirm': 'Are you sure you want to permanently delete the file:',
  'dialogs.deleteDocWarn': 'This removes the PDF from the local vault and cannot be undone.',
  'dialogs.createFolderTitle': 'Create new folder',
  'dialogs.createFolderLabel': 'Folder name or path',
  'dialogs.createFolderPlaceholder': 'E.g. 2025 / Payslips 2025',
  'dialogs.createFolderError': 'Enter the folder name.',
  'dialogs.renameFolderTitle': 'Rename folder',
  'dialogs.renameFolderLabel': 'New folder name',
  'dialogs.renameFolderCurrent': 'Current folder: {path}',
  'dialogs.renameFolderError': 'Enter the new folder name.',
  'dialogs.deleteFolderTitle': 'Delete folder',
  'dialogs.deleteFolderConfirm': 'Are you sure you want to delete folder {path}?',
  'dialogs.deleteFolderWarn': 'Make sure there are no important files in this folder before continuing.',
  'dialogs.genericError': 'Operation failed. Please try again.',

  'docType.salary': 'Salary',
  'docType.holidayAllowance': 'Holiday Allowance',
  'docType.christmasAllowance': 'Christmas Allowance',
  'docType.other': 'Other',

  'profile.title': 'Profile',
  'profile.subtitle': 'Shown in the sidebar footer. All data is stored locally.',
  'profile.saveChanges': 'Save changes',
  'profile.nameLabel': 'Name',
  'profile.nameHint': 'First and last name shown in the account menu.',
  'profile.namePlaceholder': 'E.g. Jane Doe',
  'profile.nameRequired': 'Enter your name.',
  'profile.avatarLabel': 'Avatar',
  'profile.avatarHint': 'JPG, PNG or WebP up to 10 MB.',
  'profile.choose': 'Choose',
  'profile.optimizing': 'Optimising…',
  'profile.useLogo': 'Logo',
  'profile.invalidAvatar': 'Invalid format. Use JPG, PNG or WebP.',
  'profile.avatarProcessError': 'Could not process the image.',
  'profile.appearanceLabel': 'Appearance',
  'profile.appearanceHint': 'Choose between light and dark mode.',
  'profile.languageLabel': 'Language',
  'profile.languageHint': 'Application interface language.',
  'profile.vaultFolderLabel': 'Payslips folder',
  'profile.vaultFolderHint': 'Location where your PDFs are stored locally.',
  'profile.changeFolder': 'Change folder…',
  'profile.changingFolder': 'Changing…',
  'profile.openFolder': 'Open folder',
  'profile.contactLabel': 'Contact',
  'profile.contactHint': 'Send a suggestion, question, or report an issue.',
  'profile.contactAction': 'Send message',

  'contact.title': 'Contact',
  'contact.description': 'Send a suggestion, question, or report an issue.',
  'contact.emailLabel': 'Email',
  'contact.emailPlaceholder': 'name@example.com',
  'contact.messageLabel': 'Message',
  'contact.messagePlaceholder': 'Write your message (max 200 characters)…',
  'contact.privacyNote': 'Voluntary submission via Web3Forms. No files or vault data are sent.',
  'contact.send': 'Send',
  'contact.sending': 'Sending…',
  'contact.successTitle': 'Thanks for reaching out',
  'contact.successMessage': 'Your message has been sent successfully.',
  'contact.errorInvalidEmail': 'Please enter a valid email address.',
  'contact.errorEmptyMessage': 'Please write a message before sending.',
  'contact.errorMessageTooLong': 'Message cannot exceed 200 characters.',
  'contact.errorCooldown': 'Please wait a few seconds before sending another message.',
  'contact.errorOffline': 'No internet connection. Check your connection and try again.',
  'contact.errorTimeout': 'The request timed out. Please try again.',
  'contact.errorGeneric': 'Could not send your message right now. Please try again later.',
  'profile.savedTitle': 'Profile saved',
  'profile.savedDesc': 'Your details were updated locally.',
  'profile.folderChangedTitle': 'Folder updated',
  'profile.folderChangedDesc': 'New location: {path}',
  'profile.folderChangedMigrated': '{count} files migrated to {path}',

  'onboarding.title': 'Welcome to Ordenados',
  'onboarding.subtitle': 'Configure your initial preferences before getting started.',
  'onboarding.languageLabel': 'Language',
  'onboarding.nameLabel': 'Name',
  'onboarding.namePlaceholder': 'E.g. Jane Doe',
  'onboarding.avatarLabel': 'Avatar',
  'onboarding.avatarHint': 'JPG, PNG or WebP up to 10 MB.',
  'onboarding.appearanceLabel': 'Appearance',
  'onboarding.vaultFolderLabel': 'Payslips folder',
  'onboarding.vaultFolderHint': 'Choose where to store your PDFs locally (you can change this later in Profile).',
  'onboarding.chooseFolder': 'Change folder…',
  'onboarding.finish': 'Finish',
  'onboarding.finishing': 'Saving…',
  'onboarding.defaultUserName': 'Local User',
  'onboarding.back': 'Back',
  'onboarding.next': 'Next',
  'onboarding.stepOf': '{current} / {total}',
  'onboarding.step0Title': 'Choose your language',
  'onboarding.step0Subtitle': 'Select the interface language. You can change it later.',
  'onboarding.step1Title': 'Your profile',
  'onboarding.step1Subtitle': 'Enter your name and pick an avatar or keep the logo.',
  'onboarding.step2Title': 'Appearance',
  'onboarding.step2Subtitle': 'Choose between light and dark theme.',
  'onboarding.step3Title': 'Payslips folder',
  'onboarding.step3Subtitle': 'Your PDFs are stored strictly on this computer.',

  'toasts.vaultLoadError': 'Could not load the document vault.',
  'toasts.folderCreated': 'Folder created',
  'toasts.folderRenamed': 'Folder renamed',
  'toasts.folderDeleted': 'Folder deleted',
  'toasts.fileRenamed': 'File renamed',
  'toasts.moveUndone': 'Move undone',
  'toasts.moveUndoneDesc': 'The file and rule were restored.',
  'toasts.learnedRuleTitle': 'Routing rule learned',
  'toasts.learnedRuleDesc': 'Similar PDFs will be suggested for "{folder}".',
  'toasts.fileMoved': 'File moved',
  'toasts.fileMovedDesc': 'Moved to "{folder}".',
  'toasts.undo': 'Undo',
  'toasts.restored': 'Restored',
  'toasts.metaUpdated': 'Metadata updated',
  'toasts.fileDeleted': 'Payslip deleted',
  'toasts.fileDeletedDesc': 'The file was removed from the local vault.',
  'toasts.ruleSaved': 'Rule saved',
  'toasts.ruleDeleted': 'Rule deleted',
  'toasts.learnedRuleDeleted': 'Learned rule removed',
  'toasts.settingsSaved': 'Settings saved',
  'toasts.importCommitError': 'Could not complete the PDF import.',
  'toasts.updateAvailableTitle': 'New version available',
  'toasts.updateAvailableDesc': 'Version {version} is available to download.',
  'toasts.updateErrorTitle': 'Error checking for updates',
  'toasts.updateInstallError': 'Could not open the update page.',
  'toasts.vaultChangeError': 'Could not change the payslips folder.',
  'toasts.vaultPickError': 'Could not select the folder.'
}

const es: TranslationMessages = {
  'common.cancel': 'Cancelar',
  'common.save': 'Guardar',
  'common.saving': 'Guardando…',
  'common.delete': 'Eliminar',
  'common.close': 'Cerrar',
  'common.done': 'Finalizar',
  'common.errorTitle': 'Se produjo un error',
  'common.desktopOnly': 'Disponible en la app de escritorio',
  'common.desktopOnlyDesc': 'La importación de PDF requiere la aplicación Electron.',

  'nav.skipToContent': 'Saltar al contenido principal',
  'nav.home': 'Inicio',
  'nav.dashboard': 'Panel',
  'nav.folders': 'Carpetas',
  'nav.noFolders': 'No hay carpetas creadas.',
  'nav.createFolder': 'Crear nueva carpeta',
  'nav.collapseSidebar': 'Contraer barra lateral',
  'nav.expandSidebar': 'Expandir barra lateral',
  'nav.search': 'Buscar',
  'nav.searchPlaceholder': 'Buscar…',
  'nav.searchAria': 'Buscar nóminas, carpetas y acciones (Ctrl+K)',
  'nav.searchModalTitle': 'Buscar en la bóveda',
  'nav.searchModalDesc': 'Busca nóminas, años, carpetas o acciones rápidas.',
  'nav.searchInputPlaceholder': 'Buscar nóminas, carpetas o acciones…',
  'nav.appMenu': 'Menú de la aplicación',
  'nav.openVaultFolder': 'Abrir carpeta de nóminas',
  'nav.contact': 'Contacto',
  'nav.version': 'Versión {version}',
  'nav.checkForUpdates': 'Buscar actualizaciones',
  'nav.checkingForUpdates': 'Comprobando…',
  'nav.update': 'Actualizar',
  'nav.accountMenu': 'Menú de cuenta: {name}',
  'nav.profile': 'Perfil',
  'nav.appearance': 'Apariencia',
  'nav.light': 'Claro',
  'nav.dark': 'Oscuro',
  'nav.logoAlt': 'Logotipo',
  'nav.expandOrCollapse': 'Expandir o contraer {name}',
  'nav.folderActions': 'Acciones para la carpeta {name}',
  'nav.mainAria': 'Navegación principal',

  'search.actionsGroup': 'Acciones rápidas',
  'search.documentsGroup': 'Nóminas',
  'search.foldersGroup': 'Carpetas',
  'search.importPdfs': 'Importar PDFs',
  'search.importPdfsDesc': 'Seleccionar y analizar nóminas en PDF',
  'search.createFolder': 'Crear carpeta',
  'search.createFolderDesc': 'Añadir una nueva carpeta personalizada',
  'search.toggleTheme': 'Cambiar tema',
  'search.switchToLight': 'Cambiar a modo claro',
  'search.switchToDark': 'Cambiar a modo oscuro',

  'drop.title': 'Suelta los PDF para importar',
  'drop.subtitle': 'Los archivos se analizarán y organizarán en la bóveda local.',

  'dashboard.title': 'Panel',
  'dashboard.importPdfs': 'Importar PDFs',
  'dashboard.summaryAria': 'Resumen general',
  'dashboard.payslips': 'Nóminas',
  'dashboard.years': 'Años',
  'dashboard.latestNet': 'Último neto',
  'dashboard.latestGross': 'Último bruto',
  'dashboard.evolutionAria': 'Evolución salarial',
  'dashboard.yearlySummaryAria': 'Resumen por año',
  'dashboard.emptyTitle': 'Aún no hay nóminas importadas',
  'dashboard.emptyDesc': 'Importa tus nóminas en PDF para empezar.',
  'dashboard.emptyCta': 'Importar PDFs',
  'dashboard.caption': 'Resumen anual de nóminas',
  'dashboard.year': 'Año',
  'dashboard.totalGross': 'Total Bruto',
  'dashboard.totalNet': 'Total Neto',
  'dashboard.open': 'Abrir',
  'dashboard.openYearAria': 'Abrir carpeta del año {year}',

  'chart.title': 'Evolución del salario',
  'chart.subtitle': 'Suma mensual de los valores leídos en los PDF importados.',
  'chart.legendAria': 'Leyenda del gráfico',
  'chart.net': 'Neto',
  'chart.gross': 'Bruto',
  'chart.emptyTitle': 'Sin valores salariales registrados',
  'chart.emptyText': 'Al importar nóminas en PDF, los importes neto y bruto se sumarán aquí por mes.',
  'chart.svgAria': 'Gráfico de evolución mensual del salario neto y bruto',

  'folders.breadcrumbAria': 'Ubicación de la carpeta',
  'folders.defaultTitle': 'Carpeta',
  'folders.docsInFolderOne': '{count} nómina en esta carpeta',
  'folders.docsInFolderMany': '{count} nóminas en esta carpeta',
  'folders.importHere': 'Importar aquí',
  'folders.documentsAria': 'Documentos de la carpeta',
  'folders.emptyTitle': 'Esta carpeta está vacía',
  'folders.emptyDesc': 'Importa PDFs o arrastra archivos desde otras carpetas aquí.',

  'docList.emptyTitle': 'No se encontraron nóminas',
  'docList.emptyDesc': 'Importa PDFs o ajusta los filtros de búsqueda para ver documentos aquí.',
  'docList.caption': 'Lista de nóminas y documentos',
  'docList.file': 'Archivo',
  'docList.period': 'Período',
  'docList.gross': 'Bruto',
  'docList.net': 'Neto',
  'docList.actions': 'Acciones',
  'docList.learnedBadge': 'Aprendida',
  'docList.learnedTitle': 'Clasificado por regla aprendida',
  'docList.open': 'Abrir',
  'docList.rename': 'Renombrar',
  'docList.moveTo': 'Mover a...',
  'docList.editMeta': 'Editar metadatos',
  'docList.revealInFolder': 'Mostrar en carpeta',
  'docList.delete': 'Eliminar',
  'docList.actionsFor': 'Acciones para {name}',
  'docList.listAria': 'Lista de nóminas',

  'importModal.title': 'Importación de PDFs',
  'importModal.description': 'Los archivos se analizan y organizan automáticamente en la bóveda local.',
  'importModal.empty': 'No hay archivos en procesamiento.',
  'importModal.statusPending': 'En cola',
  'importModal.statusProcessing': 'Procesando…',
  'importModal.statusDone': 'Importado con éxito',
  'importModal.statusDuplicate': 'Duplicado',
  'importModal.statusError': 'Error',
  'importModal.duplicateDesc': 'Duplicado ya existente en la bóveda.',
  'importModal.readError': 'No se pudo leer el archivo PDF.',
  'importModal.importBatchError': 'No se pudieron importar los archivos PDF seleccionados.',
  'importModal.importedOne': 'Nómina importada',
  'importModal.importedMany': '{count} nóminas importadas',
  'importModal.importedDesc': 'Los archivos se organizaron en la bóveda local.',
  'importModal.done': 'Finalizar',

  'dialogs.renameDocTitle': 'Renombrar archivo',
  'dialogs.renameDocLabel': 'Nuevo nombre del archivo PDF',
  'dialogs.renameDocError': 'Introduce un nombre válido.',
  'dialogs.moveDocTitle': 'Mover a carpeta',
  'dialogs.moveDocLabel': 'Carpeta de destino (existente o nueva)',
  'dialogs.moveDocPlaceholder': 'Ej.: 2025/04-Abril o Gastos Médicos',
  'dialogs.moveDocError': 'Indica la carpeta de destino.',
  'dialogs.moveDocLearnTitle': 'Aprender esta regla para futuros archivos similares',
  'dialogs.moveDocLearnDesc': 'La próxima vez que importes una nómina similar, la aplicación sugerirá esta carpeta automáticamente.',
  'dialogs.editMetaTitle': 'Editar metadatos',
  'dialogs.year': 'Año',
  'dialogs.month': 'Mes',
  'dialogs.docType': 'Tipo de documento',
  'dialogs.grossAmount': 'Importe bruto (EUR)',
  'dialogs.netAmount': 'Importe neto (EUR)',
  'dialogs.entity': 'Entidad',
  'dialogs.optional': 'Opcional',
  'dialogs.notes': 'Notas',
  'dialogs.notesPlaceholder': 'Notas internas opcionales',
  'dialogs.invalidGross': 'Importe bruto inválido.',
  'dialogs.invalidNet': 'Importe neto inválido.',
  'dialogs.deleteDocTitle': 'Eliminar archivo',
  'dialogs.deleteDocConfirm': '¿Seguro que deseas eliminar permanentemente el archivo:',
  'dialogs.deleteDocWarn': 'Esta acción elimina el PDF de la bóveda local y no se puede deshacer.',
  'dialogs.createFolderTitle': 'Crear nueva carpeta',
  'dialogs.createFolderLabel': 'Nombre o ruta de la carpeta',
  'dialogs.createFolderPlaceholder': 'Ej: 2025 / Nóminas 2025',
  'dialogs.createFolderError': 'Indica el nombre de la carpeta.',
  'dialogs.renameFolderTitle': 'Renombrar carpeta',
  'dialogs.renameFolderLabel': 'Nuevo nombre de la carpeta',
  'dialogs.renameFolderCurrent': 'Carpeta actual: {path}',
  'dialogs.renameFolderError': 'Indica el nuevo nombre de la carpeta.',
  'dialogs.deleteFolderTitle': 'Eliminar carpeta',
  'dialogs.deleteFolderConfirm': '¿Seguro que deseas eliminar la carpeta {path}?',
  'dialogs.deleteFolderWarn': 'Asegúrate de que no haya archivos importantes antes de continuar.',
  'dialogs.genericError': 'La operación falló. Inténtalo de nuevo.',

  'docType.salary': 'Salario',
  'docType.holidayAllowance': 'Paga de vacaciones',
  'docType.christmasAllowance': 'Paga de Navidad',
  'docType.other': 'Otro',

  'profile.title': 'Perfil',
  'profile.subtitle': 'Se muestra en el pie de la barra lateral. Todos los datos se guardan localmente.',
  'profile.saveChanges': 'Guardar cambios',
  'profile.nameLabel': 'Nombre',
  'profile.nameHint': 'Nombre y apellido mostrados en el menú de cuenta.',
  'profile.namePlaceholder': 'Ej.: Ana López',
  'profile.nameRequired': 'Indica tu nombre.',
  'profile.avatarLabel': 'Avatar',
  'profile.avatarHint': 'JPG, PNG o WebP hasta 10 MB.',
  'profile.choose': 'Elegir',
  'profile.optimizing': 'Optimizando…',
  'profile.useLogo': 'Logotipo',
  'profile.invalidAvatar': 'Formato inválido. Usa JPG, PNG o WebP.',
  'profile.avatarProcessError': 'No se pudo procesar la imagen.',
  'profile.appearanceLabel': 'Apariencia',
  'profile.appearanceHint': 'Elige entre el modo claro y el modo oscuro.',
  'profile.languageLabel': 'Idioma',
  'profile.languageHint': 'Idioma de la interfaz de la aplicación.',
  'profile.vaultFolderLabel': 'Carpeta de nóminas',
  'profile.vaultFolderHint': 'Ubicación donde se guardan tus PDF localmente.',
  'profile.changeFolder': 'Cambiar carpeta…',
  'profile.changingFolder': 'Cambiando…',
  'profile.openFolder': 'Abrir carpeta',
  'profile.contactLabel': 'Contacto',
  'profile.contactHint': 'Envíe una sugerencia, duda o informe de un problema.',
  'profile.contactAction': 'Enviar mensaje',

  'contact.title': 'Contacto',
  'contact.description': 'Envíe una sugerencia, duda o informe de un problema.',
  'contact.emailLabel': 'Correo electrónico',
  'contact.emailPlaceholder': 'nombre@ejemplo.es',
  'contact.messageLabel': 'Mensaje',
  'contact.messagePlaceholder': 'Escriba su mensaje (máximo 200 caracteres)…',
  'contact.privacyNote': 'Envío voluntario mediante Web3Forms. No se envían archivos ni datos del cofre.',
  'contact.send': 'Enviar',
  'contact.sending': 'Enviando…',
  'contact.successTitle': 'Gracias por contactar',
  'contact.successMessage': 'Su mensaje se ha enviado correctamente.',
  'contact.errorInvalidEmail': 'Indique una dirección de correo electrónico válida.',
  'contact.errorEmptyMessage': 'Escriba un mensaje antes de enviar.',
  'contact.errorMessageTooLong': 'El mensaje no puede superar los 200 caracteres.',
  'contact.errorCooldown': 'Espere unos segundos antes de enviar otro mensaje.',
  'contact.errorOffline': 'Sin conexión a internet. Compruebe la conexión e inténtelo de nuevo.',
  'contact.errorTimeout': 'El envío tardó demasiado. Inténtelo de nuevo.',
  'contact.errorGeneric': 'No se pudo enviar el mensaje en este momento. Inténtelo más tarde.',
  'profile.savedTitle': 'Perfil guardado',
  'profile.savedDesc': 'Tus datos se actualizaron localmente.',
  'profile.folderChangedTitle': 'Carpeta actualizada',
  'profile.folderChangedDesc': 'Nueva ubicación: {path}',
  'profile.folderChangedMigrated': '{count} archivos migrados a {path}',

  'onboarding.title': 'Bienvenido a Ordenados',
  'onboarding.subtitle': 'Configura tus preferencias iniciales antes de empezar.',
  'onboarding.languageLabel': 'Idioma',
  'onboarding.nameLabel': 'Nombre',
  'onboarding.namePlaceholder': 'Ej.: Ana López',
  'onboarding.avatarLabel': 'Avatar',
  'onboarding.avatarHint': 'JPG, PNG o WebP hasta 10 MB.',
  'onboarding.appearanceLabel': 'Apariencia',
  'onboarding.vaultFolderLabel': 'Carpeta de nóminas',
  'onboarding.vaultFolderHint': 'Elige dónde guardar tus PDF localmente (puedes cambiarlo más tarde en Perfil).',
  'onboarding.chooseFolder': 'Cambiar carpeta…',
  'onboarding.finish': 'Finalizar',
  'onboarding.finishing': 'Guardando…',
  'onboarding.defaultUserName': 'Usuario Local',
  'onboarding.back': 'Anterior',
  'onboarding.next': 'Siguiente',
  'onboarding.stepOf': '{current} / {total}',
  'onboarding.step0Title': 'Elige tu idioma',
  'onboarding.step0Subtitle': 'Selecciona el idioma de la interfaz. Puedes cambiarlo más tarde.',
  'onboarding.step1Title': 'Tu perfil',
  'onboarding.step1Subtitle': 'Indica tu nombre y elige un avatar o mantén el logotipo.',
  'onboarding.step2Title': 'Apariencia',
  'onboarding.step2Subtitle': 'Elige entre el tema claro y el tema oscuro.',
  'onboarding.step3Title': 'Carpeta de nóminas',
  'onboarding.step3Subtitle': 'Tus PDF se guardan únicamente en este ordenador.',

  'toasts.vaultLoadError': 'No se pudo cargar la bóveda de documentos.',
  'toasts.folderCreated': 'Carpeta creada',
  'toasts.folderRenamed': 'Carpeta renombrada',
  'toasts.folderDeleted': 'Carpeta eliminada',
  'toasts.fileRenamed': 'Archivo renombrado',
  'toasts.moveUndone': 'Movimiento deshecho',
  'toasts.moveUndoneDesc': 'Se restauraron el archivo y la regla.',
  'toasts.learnedRuleTitle': 'Regla aprendida',
  'toasts.learnedRuleDesc': 'Los PDF similares se sugerirán para "{folder}".',
  'toasts.fileMoved': 'Archivo movido',
  'toasts.fileMovedDesc': 'Movido a "{folder}".',
  'toasts.undo': 'Deshacer',
  'toasts.restored': 'Restaurado',
  'toasts.metaUpdated': 'Metadatos actualizados',
  'toasts.fileDeleted': 'Nómina eliminada',
  'toasts.fileDeletedDesc': 'El archivo se eliminó de la bóveda local.',
  'toasts.ruleSaved': 'Regla guardada',
  'toasts.ruleDeleted': 'Regla eliminada',
  'toasts.learnedRuleDeleted': 'Regla aprendida eliminada',
  'toasts.settingsSaved': 'Ajustes guardados',
  'toasts.importCommitError': 'No se pudo completar la importación de PDF.',
  'toasts.updateAvailableTitle': 'Nueva versión disponible',
  'toasts.updateAvailableDesc': 'Versión {version} disponible para descargar.',
  'toasts.updateErrorTitle': 'Error al buscar actualizaciones',
  'toasts.updateInstallError': 'No se pudo abrir la página de actualización.',
  'toasts.vaultChangeError': 'No se pudo cambiar la carpeta de nóminas.',
  'toasts.vaultPickError': 'No se pudo seleccionar la carpeta.'
}

const fr: TranslationMessages = {
  'common.cancel': 'Annuler',
  'common.save': 'Enregistrer',
  'common.saving': 'Enregistrement…',
  'common.delete': 'Supprimer',
  'common.close': 'Fermer',
  'common.done': 'Terminer',
  'common.errorTitle': 'Une erreur est survenue',
  'common.desktopOnly': 'Disponible sur l’app bureau',
  'common.desktopOnlyDesc': 'L’importation de PDF nécessite l’application Electron.',

  'nav.skipToContent': 'Aller au contenu principal',
  'nav.home': 'Accueil',
  'nav.dashboard': 'Tableau de bord',
  'nav.folders': 'Dossiers',
  'nav.noFolders': 'Aucun dossier créé.',
  'nav.createFolder': 'Créer un dossier',
  'nav.collapseSidebar': 'Réduire la barre latérale',
  'nav.expandSidebar': 'Déplier la barre latérale',
  'nav.search': 'Rechercher',
  'nav.searchPlaceholder': 'Rechercher…',
  'nav.searchAria': 'Rechercher bulletins, dossiers et actions (Ctrl+K)',
  'nav.searchModalTitle': 'Rechercher dans le coffre',
  'nav.searchModalDesc': 'Recherchez des bulletins, années, dossiers ou actions rapides.',
  'nav.searchInputPlaceholder': 'Rechercher bulletins, dossiers ou actions…',
  'nav.appMenu': 'Menu de l’application',
  'nav.openVaultFolder': 'Ouvrir le dossier des bulletins',
  'nav.contact': 'Contact',
  'nav.version': 'Version {version}',
  'nav.checkForUpdates': 'Vérifier les mises à jour',
  'nav.checkingForUpdates': 'Vérification…',
  'nav.update': 'Mettre à jour',
  'nav.accountMenu': 'Menu du compte : {name}',
  'nav.profile': 'Profil',
  'nav.appearance': 'Apparence',
  'nav.light': 'Clair',
  'nav.dark': 'Sombre',
  'nav.logoAlt': 'Logo',
  'nav.expandOrCollapse': 'Déplier ou réduire {name}',
  'nav.folderActions': 'Actions pour le dossier {name}',
  'nav.mainAria': 'Navigation principale',

  'search.actionsGroup': 'Actions rapides',
  'search.documentsGroup': 'Bulletins',
  'search.foldersGroup': 'Dossiers',
  'search.importPdfs': 'Importer des PDF',
  'search.importPdfsDesc': 'Sélectionner et analyser des bulletins de paie',
  'search.createFolder': 'Créer un dossier',
  'search.createFolderDesc': 'Ajouter un nouveau dossier personnalisé',
  'search.toggleTheme': 'Changer de thème',
  'search.switchToLight': 'Passer en mode clair',
  'search.switchToDark': 'Passer en mode sombre',

  'drop.title': 'Déposez les PDF pour importer',
  'drop.subtitle': 'Les fichiers seront analysés et classés dans le coffre local.',

  'dashboard.title': 'Tableau de bord',
  'dashboard.importPdfs': 'Importer des PDF',
  'dashboard.summaryAria': 'Résumé général',
  'dashboard.payslips': 'Bulletins',
  'dashboard.years': 'Années',
  'dashboard.latestNet': 'Dernier net',
  'dashboard.latestGross': 'Dernier brut',
  'dashboard.evolutionAria': 'Évolution salariale',
  'dashboard.yearlySummaryAria': 'Résumé annuel',
  'dashboard.emptyTitle': 'Aucun bulletin importé',
  'dashboard.emptyDesc': 'Importez vos bulletins de paie PDF pour commencer.',
  'dashboard.emptyCta': 'Importer des PDF',
  'dashboard.caption': 'Résumé annuel des bulletins',
  'dashboard.year': 'Année',
  'dashboard.totalGross': 'Total Brut',
  'dashboard.totalNet': 'Total Net',
  'dashboard.open': 'Ouvrir',
  'dashboard.openYearAria': 'Ouvrir le dossier de l’année {year}',

  'chart.title': 'Évolution du salaire',
  'chart.subtitle': 'Somme mensuelle des montants lus dans les PDF importés.',
  'chart.legendAria': 'Légende du graphique',
  'chart.net': 'Net',
  'chart.gross': 'Brut',
  'chart.emptyTitle': 'Aucun montant salarial enregistré',
  'chart.emptyText': 'Lors de l’importation de PDF, les montants net et brut seront additionnés ici par mois.',
  'chart.svgAria': 'Graphique d’évolution mensuelle du salaire net et brut',

  'folders.breadcrumbAria': 'Emplacement du dossier',
  'folders.defaultTitle': 'Dossier',
  'folders.docsInFolderOne': '{count} bulletin dans ce dossier',
  'folders.docsInFolderMany': '{count} bulletins dans ce dossier',
  'folders.importHere': 'Importer ici',
  'folders.documentsAria': 'Documents du dossier',
  'folders.emptyTitle': 'Ce dossier est vide',
  'folders.emptyDesc': 'Importez des PDF ou glissez des fichiers depuis d’autres dossiers ici.',

  'docList.emptyTitle': 'Aucun bulletin trouvé',
  'docList.emptyDesc': 'Importez des PDF ou ajustez vos filtres pour voir les documents ici.',
  'docList.caption': 'Liste des bulletins de paie et documents',
  'docList.file': 'Fichier',
  'docList.period': 'Période',
  'docList.gross': 'Brut',
  'docList.net': 'Net',
  'docList.actions': 'Actions',
  'docList.learnedBadge': 'Apprise',
  'docList.learnedTitle': 'Classé par une règle apprise',
  'docList.open': 'Ouvrir',
  'docList.rename': 'Renommer',
  'docList.moveTo': 'Déplacer vers...',
  'docList.editMeta': 'Modifier les métadonnées',
  'docList.revealInFolder': 'Afficher dans le dossier',
  'docList.delete': 'Supprimer',
  'docList.actionsFor': 'Actions pour {name}',
  'docList.listAria': 'Liste des bulletins de paie',

  'importModal.title': 'Importation de PDF',
  'importModal.description': 'Les fichiers sont analysés et classés automatiquement dans le coffre local.',
  'importModal.empty': 'Aucun fichier en cours de traitement.',
  'importModal.statusPending': 'En file',
  'importModal.statusProcessing': 'Traitement…',
  'importModal.statusDone': 'Importé avec succès',
  'importModal.statusDuplicate': 'Doublon',
  'importModal.statusError': 'Erreur',
  'importModal.duplicateDesc': 'Doublon déjà présent dans le coffre.',
  'importModal.readError': 'Impossible de lire le fichier PDF.',
  'importModal.importBatchError': 'Impossible d’importer les fichiers PDF sélectionnés.',
  'importModal.importedOne': 'Bulletin importé',
  'importModal.importedMany': '{count} bulletins importés',
  'importModal.importedDesc': 'Les fichiers ont été classés dans le coffre local.',
  'importModal.done': 'Terminer',

  'dialogs.renameDocTitle': 'Renommer le fichier',
  'dialogs.renameDocLabel': 'Nouveau nom du fichier PDF',
  'dialogs.renameDocError': 'Veuillez saisir un nom valide.',
  'dialogs.moveDocTitle': 'Déplacer vers un dossier',
  'dialogs.moveDocLabel': 'Dossier de destination (existant ou nouveau)',
  'dialogs.moveDocPlaceholder': 'Ex. : 2025/04-Avril ou Frais médicaux',
  'dialogs.moveDocError': 'Indiquez le dossier de destination.',
  'dialogs.moveDocLearnTitle': 'Apprendre cette règle pour les fichiers similaires',
  'dialogs.moveDocLearnDesc': 'La prochaine fois, l’application proposera ce dossier automatiquement.',
  'dialogs.editMetaTitle': 'Modifier les métadonnées',
  'dialogs.year': 'Année',
  'dialogs.month': 'Mois',
  'dialogs.docType': 'Type de document',
  'dialogs.grossAmount': 'Montant brut (EUR)',
  'dialogs.netAmount': 'Montant net (EUR)',
  'dialogs.entity': 'Entité',
  'dialogs.optional': 'Facultatif',
  'dialogs.notes': 'Notes',
  'dialogs.notesPlaceholder': 'Notes internes facultatives',
  'dialogs.invalidGross': 'Montant brut invalide.',
  'dialogs.invalidNet': 'Montant net invalide.',
  'dialogs.deleteDocTitle': 'Supprimer le fichier',
  'dialogs.deleteDocConfirm': 'Voulez-vous vraiment supprimer définitivement le fichier :',
  'dialogs.deleteDocWarn': 'Cette action supprime le PDF du coffre local et est irréversible.',
  'dialogs.createFolderTitle': 'Créer un dossier',
  'dialogs.createFolderLabel': 'Nom ou chemin du dossier',
  'dialogs.createFolderPlaceholder': 'Ex : 2025 / Bulletins 2025',
  'dialogs.createFolderError': 'Indiquez le nom du dossier.',
  'dialogs.renameFolderTitle': 'Renommer le dossier',
  'dialogs.renameFolderLabel': 'Nouveau nom du dossier',
  'dialogs.renameFolderCurrent': 'Dossier actuel : {path}',
  'dialogs.renameFolderError': 'Indiquez le nouveau nom du dossier.',
  'dialogs.deleteFolderTitle': 'Supprimer le dossier',
  'dialogs.deleteFolderConfirm': 'Voulez-vous vraiment supprimer le dossier {path} ?',
  'dialogs.deleteFolderWarn': 'Assurez-vous qu’il ne contient aucun fichier important avant de continuer.',
  'dialogs.genericError': 'L’opération a échoué. Veuillez réessayer.',

  'docType.salary': 'Salaire',
  'docType.holidayAllowance': 'Prime de vacances',
  'docType.christmasAllowance': 'Prime de Noël',
  'docType.other': 'Autre',

  'profile.title': 'Profil',
  'profile.subtitle': 'Affiché en bas de la barre latérale. Toutes les données restent locales.',
  'profile.saveChanges': 'Enregistrer',
  'profile.nameLabel': 'Nom',
  'profile.nameHint': 'Prénom et nom affichés dans le menu du compte.',
  'profile.namePlaceholder': 'Ex. : Marie Martin',
  'profile.nameRequired': 'Indiquez votre nom.',
  'profile.avatarLabel': 'Avatar',
  'profile.avatarHint': 'JPG, PNG ou WebP jusqu’à 10 Mo.',
  'profile.choose': 'Choisir',
  'profile.optimizing': 'Optimisation…',
  'profile.useLogo': 'Logo',
  'profile.invalidAvatar': 'Format invalide. Utilisez JPG, PNG ou WebP.',
  'profile.avatarProcessError': 'Impossible de traiter l’image.',
  'profile.appearanceLabel': 'Apparence',
  'profile.appearanceHint': 'Choisissez entre le mode clair et le mode sombre.',
  'profile.languageLabel': 'Langue',
  'profile.languageHint': 'Langue de l’interface de l’application.',
  'profile.vaultFolderLabel': 'Dossier des bulletins',
  'profile.vaultFolderHint': 'Emplacement local où vos PDF sont stockés.',
  'profile.changeFolder': 'Changer de dossier…',
  'profile.changingFolder': 'Modification…',
  'profile.openFolder': 'Ouvrir le dossier',
  'profile.contactLabel': 'Contact',
  'profile.contactHint': 'Envoyez une suggestion, une question ou signalez un problème.',
  'profile.contactAction': 'Envoyer un message',

  'contact.title': 'Contact',
  'contact.description': 'Envoyez une suggestion, une question ou signalez un problème.',
  'contact.emailLabel': 'E-mail',
  'contact.emailPlaceholder': 'nom@exemple.fr',
  'contact.messageLabel': 'Message',
  'contact.messagePlaceholder': 'Écrivez votre message (200 caractères maximum)…',
  'contact.privacyNote': 'Envoi volontaire via Web3Forms. Aucun fichier ni donnée du coffre n’est envoyé.',
  'contact.send': 'Envoyer',
  'contact.sending': 'Envoi…',
  'contact.successTitle': 'Merci de nous avoir contactés',
  'contact.successMessage': 'Votre message a bien été envoyé.',
  'contact.errorInvalidEmail': 'Veuillez saisir une adresse e-mail valide.',
  'contact.errorEmptyMessage': 'Veuillez écrire un message avant d’envoyer.',
  'contact.errorMessageTooLong': 'Le message ne peut pas dépasser 200 caractères.',
  'contact.errorCooldown': 'Veuillez patienter quelques secondes avant d’envoyer un autre message.',
  'contact.errorOffline': 'Aucune connexion internet. Vérifiez votre connexion et réessayez.',
  'contact.errorTimeout': 'L’envoi a pris trop de temps. Veuillez réessayer.',
  'contact.errorGeneric': 'Impossible d’envoyer le message pour le moment. Veuillez réessayer plus tard.',
  'profile.savedTitle': 'Profil enregistré',
  'profile.savedDesc': 'Vos informations ont été mises à jour localement.',
  'profile.folderChangedTitle': 'Dossier mis à jour',
  'profile.folderChangedDesc': 'Nouvel emplacement : {path}',
  'profile.folderChangedMigrated': '{count} fichiers migrés vers {path}',

  'onboarding.title': 'Bienvenue dans Ordenados',
  'onboarding.subtitle': 'Configurez vos préférences initiales avant de commencer.',
  'onboarding.languageLabel': 'Langue',
  'onboarding.nameLabel': 'Nom',
  'onboarding.namePlaceholder': 'Ex. : Marie Martin',
  'onboarding.avatarLabel': 'Avatar',
  'onboarding.avatarHint': 'JPG, PNG ou WebP jusqu’à 10 Mo.',
  'onboarding.appearanceLabel': 'Apparence',
  'onboarding.vaultFolderLabel': 'Dossier des bulletins',
  'onboarding.vaultFolderHint': 'Choisissez où stocker vos PDF localement (modifiable plus tard dans le Profil).',
  'onboarding.chooseFolder': 'Changer de dossier…',
  'onboarding.finish': 'Terminer',
  'onboarding.finishing': 'Enregistrement…',
  'onboarding.defaultUserName': 'Utilisateur Local',
  'onboarding.back': 'Précédent',
  'onboarding.next': 'Suivant',
  'onboarding.stepOf': '{current} / {total}',
  'onboarding.step0Title': 'Choisissez votre langue',
  'onboarding.step0Subtitle': 'Sélectionnez la langue de l’interface. Modifiable plus tard.',
  'onboarding.step1Title': 'Votre profil',
  'onboarding.step1Subtitle': 'Indiquez votre nom et choisissez un avatar ou gardez le logo.',
  'onboarding.step2Title': 'Apparence',
  'onboarding.step2Subtitle': 'Choisissez entre le thème clair et le thème sombre.',
  'onboarding.step3Title': 'Dossier des bulletins',
  'onboarding.step3Subtitle': 'Vos PDF sont stockés uniquement sur cet ordinateur.',

  'toasts.vaultLoadError': 'Impossible de charger le coffre de documents.',
  'toasts.folderCreated': 'Dossier créé',
  'toasts.folderRenamed': 'Dossier renommé',
  'toasts.folderDeleted': 'Dossier supprimé',
  'toasts.fileRenamed': 'Fichier renommé',
  'toasts.moveUndone': 'Déplacement annulé',
  'toasts.moveUndoneDesc': 'Le fichier et la règle ont été restaurés.',
  'toasts.learnedRuleTitle': 'Règle apprise',
  'toasts.learnedRuleDesc': 'Les PDF similaires seront proposés pour « {folder} ».',
  'toasts.fileMoved': 'Fichier déplacé',
  'toasts.fileMovedDesc': 'Déplacé vers « {folder} ».',
  'toasts.undo': 'Annuler',
  'toasts.restored': 'Restauré',
  'toasts.metaUpdated': 'Métadonnées mises à jour',
  'toasts.fileDeleted': 'Bulletin supprimé',
  'toasts.fileDeletedDesc': 'Le fichier a été supprimé du coffre local.',
  'toasts.ruleSaved': 'Règle enregistrée',
  'toasts.ruleDeleted': 'Règle supprimée',
  'toasts.learnedRuleDeleted': 'Règle apprise supprimée',
  'toasts.settingsSaved': 'Paramètres enregistrés',
  'toasts.importCommitError': 'Impossible de terminer l’importation des PDF.',
  'toasts.updateAvailableTitle': 'Nouvelle version disponible',
  'toasts.updateAvailableDesc': 'La version {version} est disponible au téléchargement.',
  'toasts.updateErrorTitle': 'Erreur lors de la vérification',
  'toasts.updateInstallError': 'Impossible d’ouvrir la page de mise à jour.',
  'toasts.vaultChangeError': 'Impossible de changer le dossier des bulletins.',
  'toasts.vaultPickError': 'Impossible de sélectionner le dossier.'
}

const de: TranslationMessages = {
  'common.cancel': 'Abbrechen',
  'common.save': 'Speichern',
  'common.saving': 'Speichert…',
  'common.delete': 'Löschen',
  'common.close': 'Schließen',
  'common.done': 'Fertig',
  'common.errorTitle': 'Ein Fehler ist aufgetreten',
  'common.desktopOnly': 'In der Desktop-App verfügbar',
  'common.desktopOnlyDesc': 'Der PDF-Import erfordert die Electron-Anwendung.',

  'nav.skipToContent': 'Zum Hauptinhalt springen',
  'nav.home': 'Start',
  'nav.dashboard': 'Übersicht',
  'nav.folders': 'Ordner',
  'nav.noFolders': 'Keine Ordner erstellt.',
  'nav.createFolder': 'Neuen Ordner erstellen',
  'nav.collapseSidebar': 'Seitenleiste einklappen',
  'nav.expandSidebar': 'Seitenleiste ausklappen',
  'nav.search': 'Suchen',
  'nav.searchPlaceholder': 'Suchen…',
  'nav.searchAria': 'Gehaltsabrechnungen, Ordner und Aktionen suchen (Strg+K)',
  'nav.searchModalTitle': 'Im Tresor suchen',
  'nav.searchModalDesc': 'Suche nach Abrechnungen, Jahren, Ordnern oder Schnellaktionen.',
  'nav.searchInputPlaceholder': 'Abrechnungen, Ordner oder Aktionen suchen…',
  'nav.appMenu': 'Anwendungsmenü',
  'nav.openVaultFolder': 'Abrechnungsordner öffnen',
  'nav.contact': 'Kontakt',
  'nav.version': 'Version {version}',
  'nav.checkForUpdates': 'Nach Updates suchen',
  'nav.checkingForUpdates': 'Suche…',
  'nav.update': 'Aktualisieren',
  'nav.accountMenu': 'Kontomenü: {name}',
  'nav.profile': 'Profil',
  'nav.appearance': 'Erscheinungsbild',
  'nav.light': 'Hell',
  'nav.dark': 'Dunkel',
  'nav.logoAlt': 'Logo',
  'nav.expandOrCollapse': '{name} auf- oder zuklappen',
  'nav.folderActions': 'Aktionen für Ordner {name}',
  'nav.mainAria': 'Hauptnavigation',

  'search.actionsGroup': 'Schnellaktionen',
  'search.documentsGroup': 'Abrechnungen',
  'search.foldersGroup': 'Ordner',
  'search.importPdfs': 'PDFs importieren',
  'search.importPdfsDesc': 'Gehaltsabrechnungen auswählen und analysieren',
  'search.createFolder': 'Ordner erstellen',
  'search.createFolderDesc': 'Neuen benutzerdefinierten Ordner hinzufügen',
  'search.toggleTheme': 'Design wechseln',
  'search.switchToLight': 'Zum hellen Modus wechseln',
  'search.switchToDark': 'Zum dunklen Modus wechseln',

  'drop.title': 'PDFs zum Importieren ablegen',
  'drop.subtitle': 'Dateien werden analysiert und im lokalen Tresor organisiert.',

  'dashboard.title': 'Übersicht',
  'dashboard.importPdfs': 'PDFs importieren',
  'dashboard.summaryAria': 'Zusammenfassung',
  'dashboard.payslips': 'Abrechnungen',
  'dashboard.years': 'Jahre',
  'dashboard.latestNet': 'Letztes Netto',
  'dashboard.latestGross': 'Letztes Brutto',
  'dashboard.evolutionAria': 'Gehaltsentwicklung',
  'dashboard.yearlySummaryAria': 'Jahresübersicht',
  'dashboard.emptyTitle': 'Noch keine Abrechnungen importiert',
  'dashboard.emptyDesc': 'Importiere deine PDF-Gehaltsabrechnungen, um zu beginnen.',
  'dashboard.emptyCta': 'PDFs importieren',
  'dashboard.caption': 'Jährliche Gehaltsübersicht',
  'dashboard.year': 'Jahr',
  'dashboard.totalGross': 'Gesamt Brutto',
  'dashboard.totalNet': 'Gesamt Netto',
  'dashboard.open': 'Öffnen',
  'dashboard.openYearAria': 'Ordner für Jahr {year} öffnen',

  'chart.title': 'Gehaltsentwicklung',
  'chart.subtitle': 'Monatliche Summe der aus importierten PDFs gelesenen Werte.',
  'chart.legendAria': 'Diagrammlegende',
  'chart.net': 'Netto',
  'chart.gross': 'Brutto',
  'chart.emptyTitle': 'Keine Gehaltswerte erfasst',
  'chart.emptyText': 'Beim Import von PDF-Abrechnungen werden Netto- und Bruttobeträge hier monatlich summiert.',
  'chart.svgAria': 'Diagramm der monatlichen Netto- und Bruttogehaltsentwicklung',

  'folders.breadcrumbAria': 'Ordnerpfad',
  'folders.defaultTitle': 'Ordner',
  'folders.docsInFolderOne': '{count} Abrechnung in diesem Ordner',
  'folders.docsInFolderMany': '{count} Abrechnungen in diesem Ordner',
  'folders.importHere': 'Hierher importieren',
  'folders.documentsAria': 'Ordnerdokumente',
  'folders.emptyTitle': 'Dieser Ordner ist leer',
  'folders.emptyDesc': 'Importiere PDFs oder ziehe Dateien aus anderen Ordnern hierher.',

  'docList.emptyTitle': 'Keine Abrechnungen gefunden',
  'docList.emptyDesc': 'Importiere PDFs oder passe die Suchfilter an.',
  'docList.caption': 'Liste der Gehaltsabrechnungen und Dokumente',
  'docList.file': 'Datei',
  'docList.period': 'Zeitraum',
  'docList.gross': 'Brutto',
  'docList.net': 'Netto',
  'docList.actions': 'Aktionen',
  'docList.learnedBadge': 'Gelernt',
  'docList.learnedTitle': 'Durch gelernte Regel einsortiert',
  'docList.open': 'Öffnen',
  'docList.rename': 'Umbenennen',
  'docList.moveTo': 'Verschieben nach...',
  'docList.editMeta': 'Metadaten bearbeiten',
  'docList.revealInFolder': 'Im Ordner anzeigen',
  'docList.delete': 'Löschen',
  'docList.actionsFor': 'Aktionen für {name}',
  'docList.listAria': 'Liste der Gehaltsabrechnungen',

  'importModal.title': 'PDF-Import',
  'importModal.description': 'Dateien werden analysiert und automatisch im lokalen Tresor organisiert.',
  'importModal.empty': 'Keine Dateien in Bearbeitung.',
  'importModal.statusPending': 'In Warteschlange',
  'importModal.statusProcessing': 'Wird verarbeitet…',
  'importModal.statusDone': 'Erfolgreich importiert',
  'importModal.statusDuplicate': 'Duplikat',
  'importModal.statusError': 'Fehler',
  'importModal.duplicateDesc': 'Duplikat existiert bereits im Tresor.',
  'importModal.readError': 'PDF-Datei konnte nicht gelesen werden.',
  'importModal.importBatchError': 'Ausgewählte PDF-Dateien konnten nicht importiert werden.',
  'importModal.importedOne': 'Abrechnung importiert',
  'importModal.importedMany': '{count} Abrechnungen importiert',
  'importModal.importedDesc': 'Die Dateien wurden im lokalen Tresor organisiert.',
  'importModal.done': 'Fertig',

  'dialogs.renameDocTitle': 'Datei umbenennen',
  'dialogs.renameDocLabel': 'Neuer PDF-Dateiname',
  'dialogs.renameDocError': 'Bitte einen gültigen Namen eingeben.',
  'dialogs.moveDocTitle': 'In Ordner verschieben',
  'dialogs.moveDocLabel': 'Zielordner (vorhanden oder neu)',
  'dialogs.moveDocPlaceholder': 'Z. B. 2025/04-April oder Arztkosten',
  'dialogs.moveDocError': 'Bitte den Zielordner angeben.',
  'dialogs.moveDocLearnTitle': 'Diese Regel für ähnliche künftige Dateien lernen',
  'dialogs.moveDocLearnDesc': 'Beim nächsten Import einer ähnlichen Abrechnung schlägt die App diesen Ordner automatisch vor.',
  'dialogs.editMetaTitle': 'Metadaten bearbeiten',
  'dialogs.year': 'Jahr',
  'dialogs.month': 'Monat',
  'dialogs.docType': 'Dokumenttyp',
  'dialogs.grossAmount': 'Bruttobetrag (EUR)',
  'dialogs.netAmount': 'Nettobetrag (EUR)',
  'dialogs.entity': 'Stelle',
  'dialogs.optional': 'Optional',
  'dialogs.notes': 'Notizen',
  'dialogs.notesPlaceholder': 'Optionale interne Notizen',
  'dialogs.invalidGross': 'Ungültiger Bruttobetrag.',
  'dialogs.invalidNet': 'Ungültiger Nettobetrag.',
  'dialogs.deleteDocTitle': 'Datei löschen',
  'dialogs.deleteDocConfirm': 'Möchtest du diese Datei wirklich dauerhaft löschen:',
  'dialogs.deleteDocWarn': 'Dadurch wird das PDF aus dem lokalen Tresor entfernt.',
  'dialogs.createFolderTitle': 'Neuen Ordner erstellen',
  'dialogs.createFolderLabel': 'Ordnername oder Pfad',
  'dialogs.createFolderPlaceholder': 'Z. B.: 2025 / Abrechnungen 2025',
  'dialogs.createFolderError': 'Bitte einen Ordnernamen eingeben.',
  'dialogs.renameFolderTitle': 'Ordner umbenennen',
  'dialogs.renameFolderLabel': 'Neuer Ordnername',
  'dialogs.renameFolderCurrent': 'Aktueller Ordner: {path}',
  'dialogs.renameFolderError': 'Bitte einen neuen Ordnernamen eingeben.',
  'dialogs.deleteFolderTitle': 'Ordner löschen',
  'dialogs.deleteFolderConfirm': 'Möchtest du den Ordner {path} wirklich löschen?',
  'dialogs.deleteFolderWarn': 'Stelle sicher, dass sich keine wichtigen Dateien darin befinden.',
  'dialogs.genericError': 'Vorgang fehlgeschlagen. Bitte erneut versuchen.',

  'docType.salary': 'Gehalt',
  'docType.holidayAllowance': 'Urlaubsgeld',
  'docType.christmasAllowance': 'Weihnachtsgeld',
  'docType.other': 'Sonstiges',

  'profile.title': 'Profil',
  'profile.subtitle': 'Wird unten in der Seitenleiste angezeigt. Alle Daten bleiben lokal gespeichert.',
  'profile.saveChanges': 'Änderungen speichern',
  'profile.nameLabel': 'Name',
  'profile.nameHint': 'Vor- und Nachname im Kontomenü.',
  'profile.namePlaceholder': 'Z. B. Anna Schmidt',
  'profile.nameRequired': 'Bitte gib deinen Namen ein.',
  'profile.avatarLabel': 'Avatar',
  'profile.avatarHint': 'JPG, PNG oder WebP bis 10 MB.',
  'profile.choose': 'Auswählen',
  'profile.optimizing': 'Optimiere…',
  'profile.useLogo': 'Logo',
  'profile.invalidAvatar': 'Ungültiges Format. Verwende JPG, PNG oder WebP.',
  'profile.avatarProcessError': 'Bild konnte nicht verarbeitet werden.',
  'profile.appearanceLabel': 'Erscheinungsbild',
  'profile.appearanceHint': 'Zwischen hellem und dunklem Modus wählen.',
  'profile.languageLabel': 'Sprache',
  'profile.languageHint': 'Sprache der Benutzeroberfläche.',
  'profile.vaultFolderLabel': 'Abrechnungsordner',
  'profile.vaultFolderHint': 'Lokaler Speicherort deiner PDFs.',
  'profile.changeFolder': 'Ordner ändern…',
  'profile.changingFolder': 'Wird geändert…',
  'profile.openFolder': 'Ordner öffnen',
  'profile.contactLabel': 'Kontakt',
  'profile.contactHint': 'Senden Sie einen Vorschlag, eine Frage oder melden Sie ein Problem.',
  'profile.contactAction': 'Nachricht senden',

  'contact.title': 'Kontakt',
  'contact.description': 'Senden Sie einen Vorschlag, eine Frage oder melden Sie ein Problem.',
  'contact.emailLabel': 'E-Mail',
  'contact.emailPlaceholder': 'name@beispiel.de',
  'contact.messageLabel': 'Nachricht',
  'contact.messagePlaceholder': 'Schreiben Sie Ihre Nachricht (max. 200 Zeichen)…',
  'contact.privacyNote': 'Freiwilliger Versand über Web3Forms. Es werden keine Dateien oder Tresordaten gesendet.',
  'contact.send': 'Senden',
  'contact.sending': 'Wird gesendet…',
  'contact.successTitle': 'Vielen Dank für Ihre Nachricht',
  'contact.successMessage': 'Ihre Nachricht wurde erfolgreich gesendet.',
  'contact.errorInvalidEmail': 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
  'contact.errorEmptyMessage': 'Bitte schreiben Sie eine Nachricht, bevor Sie absenden.',
  'contact.errorMessageTooLong': 'Die Nachricht darf 200 Zeichen nicht überschreiten.',
  'contact.errorCooldown': 'Bitte warten Sie einige Sekunden, bevor Sie eine weitere Nachricht senden.',
  'contact.errorOffline': 'Keine Internetverbindung. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
  'contact.errorTimeout': 'Zeitüberschreitung bei der Anfrage. Bitte versuchen Sie es erneut.',
  'contact.errorGeneric': 'Die Nachricht konnte derzeit nicht gesendet werden. Bitte versuchen Sie es später erneut.',
  'profile.savedTitle': 'Profil gespeichert',
  'profile.savedDesc': 'Deine Daten wurden lokal aktualisiert.',
  'profile.folderChangedTitle': 'Ordner aktualisiert',
  'profile.folderChangedDesc': 'Neuer Speicherort: {path}',
  'profile.folderChangedMigrated': '{count} Dateien nach {path} verschoben',

  'onboarding.title': 'Willkommen bei Ordenados',
  'onboarding.subtitle': 'Richte deine ersten Einstellungen ein, bevor du beginnst.',
  'onboarding.languageLabel': 'Sprache',
  'onboarding.nameLabel': 'Name',
  'onboarding.namePlaceholder': 'Z. B. Anna Schmidt',
  'onboarding.avatarLabel': 'Avatar',
  'onboarding.avatarHint': 'JPG, PNG oder WebP bis 10 MB.',
  'onboarding.appearanceLabel': 'Erscheinungsbild',
  'onboarding.vaultFolderLabel': 'Abrechnungsordner',
  'onboarding.vaultFolderHint': 'Wähle, wo deine PDFs lokal gespeichert werden (später im Profil änderbar).',
  'onboarding.chooseFolder': 'Ordner ändern…',
  'onboarding.finish': 'Fertigstellen',
  'onboarding.finishing': 'Speichert…',
  'onboarding.defaultUserName': 'Lokaler Benutzer',
  'onboarding.back': 'Zurück',
  'onboarding.next': 'Weiter',
  'onboarding.stepOf': '{current} / {total}',
  'onboarding.step0Title': 'Wähle deine Sprache',
  'onboarding.step0Subtitle': 'Wähle die Sprache der Oberfläche. Später jederzeit änderbar.',
  'onboarding.step1Title': 'Dein Profil',
  'onboarding.step1Subtitle': 'Gib deinen Namen ein und wähle einen Avatar oder behalte das Logo.',
  'onboarding.step2Title': 'Erscheinungsbild',
  'onboarding.step2Subtitle': 'Wähle zwischen hellem und dunklem Design.',
  'onboarding.step3Title': 'Abrechnungsordner',
  'onboarding.step3Subtitle': 'Deine PDFs werden ausschließlich auf diesem Computer gespeichert.',

  'toasts.vaultLoadError': 'Dokumententresor konnte nicht geladen werden.',
  'toasts.folderCreated': 'Ordner erstellt',
  'toasts.folderRenamed': 'Ordner umbenannt',
  'toasts.folderDeleted': 'Ordner gelöscht',
  'toasts.fileRenamed': 'Datei umbenannt',
  'toasts.moveUndone': 'Verschieben rückgängig gemacht',
  'toasts.moveUndoneDesc': 'Datei und Regel wurden wiederhergestellt.',
  'toasts.learnedRuleTitle': 'Regel gelernt',
  'toasts.learnedRuleDesc': 'Ähnliche PDFs werden für „{folder}“ vorgeschlagen.',
  'toasts.fileMoved': 'Datei verschoben',
  'toasts.fileMovedDesc': 'Verschoben nach „{folder}“.',
  'toasts.undo': 'Rückgängig',
  'toasts.restored': 'Wiederhergestellt',
  'toasts.metaUpdated': 'Metadaten aktualisiert',
  'toasts.fileDeleted': 'Abrechnung gelöscht',
  'toasts.fileDeletedDesc': 'Die Datei wurde aus dem lokalen Tresor entfernt.',
  'toasts.ruleSaved': 'Regel gespeichert',
  'toasts.ruleDeleted': 'Regel gelöscht',
  'toasts.learnedRuleDeleted': 'Gelernte Regel entfernt',
  'toasts.settingsSaved': 'Einstellungen gespeichert',
  'toasts.importCommitError': 'PDF-Import konnte nicht abgeschlossen werden.',
  'toasts.updateAvailableTitle': 'Neue Version verfügbar',
  'toasts.updateAvailableDesc': 'Version {version} steht zum Download bereit.',
  'toasts.updateErrorTitle': 'Fehler bei der Update-Suche',
  'toasts.updateInstallError': 'Update-Seite konnte nicht geöffnet werden.',
  'toasts.vaultChangeError': 'Abrechnungsordner konnte nicht geändert werden.',
  'toasts.vaultPickError': 'Ordner konnte nicht ausgewählt werden.'
}

export const MESSAGES: Record<AppLanguage, TranslationMessages> = {
  de,
  en,
  es,
  fr,
  pt
}
