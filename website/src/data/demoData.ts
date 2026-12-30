export interface DemoPayslip {
  id: string
  year: number
  month: number
  fileName: string
  grossAmount: number
  netAmount: number
  note?: string
}

export type DemoLocale = 'de' | 'en' | 'es' | 'fr' | 'pt'

export const DEMO_LOCALES: readonly DemoLocale[] = ['de', 'en', 'es', 'fr', 'pt'] as const

export const DEMO_APP_VERSION = '0.1.0'

export const DEMO_VAULT_PATH = 'C:\\Users\\Demo\\Documents\\ORDENADOS\\Cofre'

export const DEMO_LOCALE_INTL: Record<DemoLocale, string> = {
  de: 'de-DE',
  en: 'en-GB',
  es: 'es-ES',
  fr: 'fr-FR',
  pt: 'pt-PT'
}

export const DEMO_MONTHS_SHORT: Record<DemoLocale, readonly string[]> = {
  de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  fr: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
  pt: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
}

export const DEMO_MONTHS_LONG: Record<DemoLocale, readonly string[]> = {
  de: [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ],
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ],
  es: [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ],
  fr: [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ],
  pt: [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ]
}

export const MONTHS_SHORT = DEMO_MONTHS_SHORT.pt
export const MONTHS_LONG = DEMO_MONTHS_LONG.pt

export const DEMO_PAYSLIP_PREFIX: Record<DemoLocale, string> = {
  de: 'Gehaltsabrechnung',
  en: 'Payslip',
  es: 'Nómina',
  fr: 'Bulletin de paie',
  pt: 'Talão de Vencimento'
}

export function formatDemoPayslipFileName(month: number, locale: DemoLocale): string {
  const monthName = DEMO_MONTHS_LONG[locale][month - 1] ?? String(month).padStart(2, '0')
  return `${DEMO_PAYSLIP_PREFIX[locale]} - ${monthName}.pdf`
}

export interface DemoI18nStrings {
  // Titlebar
  openVaultFolder: string
  versionLabel: string
  checkUpdates: string
  checkingUpdates: string
  noUpdatesAvailable: string
  windowMinimize: string
  windowMaximize: string
  windowClose: string
  windowDemoToastTitle: string
  windowDemoToastSub: string
  openVaultToastTitle: string
  openVaultToastSub: string

  // Sidebar & navigation
  sidebarLabel: string
  navLabel: string
  goToPanel: string
  collapseSidebar: string
  expandSidebar: string
  searchPlaceholderShort: string
  searchAriaLabel: string
  searchInputPlaceholder: string
  searchDialogLabel: string
  searchClose: string
  searchEmptyPrefix: string
  searchGroupActions: string
  searchGroupFolders: string
  searchGroupPayslips: string
  searchActionImportSub: string
  searchActionCreateFolderSub: string
  searchActionTheme: string
  searchActionThemeToLight: string
  searchActionThemeToDark: string
  panel: string
  folders: string
  createFolder: string
  editName: string
  delete: string
  expandFolder: string
  collapseFolder: string
  folderOptions: string
  accountMenu: string
  profile: string
  appearance: string
  light: string
  dark: string
  language: string

  // Overview
  importPdfs: string
  importHere: string
  importDemoToastTitle: string
  importDemoToastSub: string
  kpiPayslips: string
  kpiYears: string
  kpiLatestNet: string
  kpiLatestGross: string
  chartTitle: string
  chartSubtitle: string
  chartLegendLabel: string
  chartNet: string
  chartGross: string
  chartAriaLabel: string
  tableCaption: string
  colYear: string
  colPayslips: string
  colTotalGross: string
  colTotalNet: string
  colOpen: string
  openYearAria: string

  // Folder / year detail
  breadcrumbLabel: string
  payslipSingular: string
  payslipPlural: string
  yearCountSingular: string
  yearCountPlural: string
  grossShort: string
  netShort: string
  colFile: string
  colPeriod: string
  colGross: string
  colNet: string
  colActions: string
  docActionsAria: string
  docMenuLabel: string
  actionOpen: string
  actionRename: string
  actionMove: string
  actionEditMeta: string
  actionReveal: string
  actionDelete: string
  docDemoToastSub: string
  emptyFolderTitle: string
  emptyFolderDesc: string

  // Modals
  createFolderTitle: string
  createFolderPlaceholder: string
  renameFolderTitle: string
  renameFolderPlaceholder: string
  deleteFolderTitle: string
  deleteFolderDescPrefix: string
  deleteFolderDescSuffix: string
  cancel: string
  create: string
  save: string
  folderNameRequired: string
  folderNameDuplicate: string

  // Toasts
  folderCreatedTitle: string
  folderRenamedTitle: string
  folderDeletedTitle: string
  payslipDeletedTitle: string
  undo: string
  dismiss: string

  // Profile
  profileSubtitle: string
  saveChanges: string
  profileNameLabel: string
  profileNameHint: string
  profileNamePlaceholder: string
  profileNameError: string
  profileSavedToastTitle: string
  profileSavedToastSub: string
  avatarLabel: string
  avatarHint: string
  avatarChoose: string
  avatarLogo: string
  avatarAlt: string
  avatarTooLargeError: string
  avatarInvalidTypeError: string
  avatarUpdatedToast: string
  avatarResetToast: string
  appearanceHint: string
  languageHint: string
  vaultPathLabel: string
  vaultPathHint: string
  changeFolder: string
  openFolder: string
}

export const DEMO_I18N: Record<DemoLocale, DemoI18nStrings> = {
  pt: {
    openVaultFolder: 'Abrir pasta dos vencimentos',
    versionLabel: 'Versão',
    checkUpdates: 'Verificação de Atualizações',
    checkingUpdates: 'A verificar atualizações…',
    noUpdatesAvailable: 'Não existem atualizações disponíveis.',
    windowMinimize: 'Minimizar janela',
    windowMaximize: 'Maximizar janela',
    windowClose: 'Fechar janela',
    windowDemoToastTitle: 'Modo demonstração',
    windowDemoToastSub: 'Os controlos da janela funcionam na aplicação Windows.',
    openVaultToastTitle: 'Pasta dos vencimentos',
    openVaultToastSub: 'C:\\Users\\Demo\\Documents\\ORDENADOS\\Cofre (modo demonstração).',

    sidebarLabel: 'Barra lateral da aplicação',
    navLabel: 'Navegação da demo',
    goToPanel: 'Ir para Painel',
    collapseSidebar: 'Recolher barra lateral',
    expandSidebar: 'Expandir barra lateral',
    searchPlaceholderShort: 'Pesquisar…',
    searchAriaLabel: 'Pesquisar folhas, pastas e ações (Ctrl+K)',
    searchInputPlaceholder: 'Pesquisar folhas, pastas ou ações…',
    searchDialogLabel: 'Pesquisar no cofre',
    searchClose: 'Fechar pesquisa',
    searchEmptyPrefix: 'Nenhum resultado encontrado para',
    searchGroupActions: 'Ações rápidas',
    searchGroupFolders: 'Pastas',
    searchGroupPayslips: 'Folhas',
    searchActionImportSub: 'Selecionar recibos em PDF do computador',
    searchActionCreateFolderSub: 'Criar uma nova pasta no cofre',
    searchActionTheme: 'Alternar tema',
    searchActionThemeToLight: 'Mudar para modo claro',
    searchActionThemeToDark: 'Mudar para modo escuro',
    panel: 'Painel',
    folders: 'Pastas',
    createFolder: 'Criar pasta',
    editName: 'Editar nome',
    delete: 'Eliminar',
    expandFolder: 'Expandir',
    collapseFolder: 'Recolher',
    folderOptions: 'Opções da pasta',
    accountMenu: 'Menu da conta',
    profile: 'Perfil',
    appearance: 'Aspeto',
    light: 'Claro',
    dark: 'Escuro',
    language: 'Língua',

    importPdfs: 'Importar PDFs',
    importHere: 'Importar aqui',
    importDemoToastTitle: 'Importar PDFs',
    importDemoToastSub: 'Descarregue a aplicação Windows para importar os seus recibos.',
    kpiPayslips: 'Vencimentos',
    kpiYears: 'Anos',
    kpiLatestNet: 'Último líquido',
    kpiLatestGross: 'Último bruto',
    chartTitle: 'Evolução do ordenado',
    chartSubtitle: 'Soma mensal dos valores lidos nos PDFs (dados fictícios).',
    chartLegendLabel: 'Legenda do gráfico',
    chartNet: 'Líquido',
    chartGross: 'Bruto',
    chartAriaLabel: 'Gráfico interativo de evolução mensal do ordenado líquido e bruto (dados fictícios)',
    tableCaption: 'Resumo por ano de vencimentos fictícios. Selecione um ano para abrir os recibos.',
    colYear: 'Ano',
    colPayslips: 'Vencimentos',
    colTotalGross: 'Total Bruto',
    colTotalNet: 'Total Líquido',
    colOpen: 'Abrir',
    openYearAria: 'Abrir recibos fictícios de',

    breadcrumbLabel: 'Localização da pasta',
    payslipSingular: 'folha nesta pasta',
    payslipPlural: 'folhas nesta pasta',
    yearCountSingular: 'vencimento',
    yearCountPlural: 'vencimentos',
    grossShort: 'Bruto',
    netShort: 'Líquido',
    colFile: 'Ficheiro',
    colPeriod: 'Período',
    colGross: 'Bruto',
    colNet: 'Líquido',
    colActions: 'Ações',
    docActionsAria: 'Ações para',
    docMenuLabel: 'Opções do recibo',
    actionOpen: 'Abrir',
    actionRename: 'Renomear',
    actionMove: 'Mover para...',
    actionEditMeta: 'Editar metadados',
    actionReveal: 'Revelar na pasta',
    actionDelete: 'Eliminar',
    docDemoToastSub: 'Disponível na aplicação Windows.',
    emptyFolderTitle: 'Esta pasta está vazia',
    emptyFolderDesc: 'Importe recibos em PDF ou mova folhas para esta pasta na aplicação Windows.',

    createFolderTitle: 'Criar pasta',
    createFolderPlaceholder: 'Ex: 2025 / Vencimentos 2025',
    renameFolderTitle: 'Editar nome',
    renameFolderPlaceholder: 'Novo nome da pasta',
    deleteFolderTitle: 'Eliminar pasta',
    deleteFolderDescPrefix: 'Tem a certeza de que pretende eliminar a pasta',
    deleteFolderDescSuffix: 'Pode desfazer esta ação através da notificação.',
    cancel: 'Cancelar',
    create: 'Criar',
    save: 'Guardar',
    folderNameRequired: 'Indique um nome para a pasta.',
    folderNameDuplicate: 'Já existe uma pasta com esse nome.',

    folderCreatedTitle: 'Pasta criada',
    folderRenamedTitle: 'Nome atualizado',
    folderDeletedTitle: 'Pasta eliminada',
    payslipDeletedTitle: 'Folha eliminada',
    undo: 'Desfazer',
    dismiss: 'Fechar notificação',

    profileSubtitle: 'Mostrado no rodapé da barra lateral. Todos os dados ficam guardados localmente.',
    saveChanges: 'Guardar alterações',
    profileNameLabel: 'Nome',
    profileNameHint: 'Primeiro e último nome exibidos no menu da conta.',
    profileNamePlaceholder: 'Ex.: Ana Silva',
    profileNameError: 'Indique o seu nome.',
    profileSavedToastTitle: 'Perfil guardado',
    profileSavedToastSub: 'As alterações foram aplicadas na demonstração.',
    avatarLabel: 'Avatar',
    avatarHint: 'JPG, PNG ou WebP até 10 MB.',
    avatarChoose: 'Escolher',
    avatarLogo: 'Logotipo',
    avatarAlt: 'Avatar atual',
    avatarTooLargeError: 'A imagem excede o limite de 10 MB.',
    avatarInvalidTypeError: 'Formato inválido. Utilize JPG, PNG ou WebP.',
    avatarUpdatedToast: 'Avatar atualizado',
    avatarResetToast: 'Logotipo reposto',
    appearanceHint: 'Escolha o tema monocromático da aplicação.',
    languageHint: 'Idioma da interface.',
    vaultPathLabel: 'Pasta dos recibos',
    vaultPathHint: 'Localização do cofre local no computador.',
    changeFolder: 'Alterar pasta',
    openFolder: 'Abrir pasta'
  },

  en: {
    openVaultFolder: 'Open payslips folder',
    versionLabel: 'Version',
    checkUpdates: 'Check for Updates',
    checkingUpdates: 'Checking for updates…',
    noUpdatesAvailable: 'No updates available.',
    windowMinimize: 'Minimize window',
    windowMaximize: 'Maximize window',
    windowClose: 'Close window',
    windowDemoToastTitle: 'Demo mode',
    windowDemoToastSub: 'Window controls are active in the Windows desktop app.',
    openVaultToastTitle: 'Payslips folder',
    openVaultToastSub: 'C:\\Users\\Demo\\Documents\\ORDENADOS\\Cofre (demo mode).',

    sidebarLabel: 'Application sidebar',
    navLabel: 'Demo navigation',
    goToPanel: 'Go to Dashboard',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    searchPlaceholderShort: 'Search…',
    searchAriaLabel: 'Search payslips, folders and actions (Ctrl+K)',
    searchInputPlaceholder: 'Search payslips, folders or actions…',
    searchDialogLabel: 'Search vault',
    searchClose: 'Close search',
    searchEmptyPrefix: 'No results found for',
    searchGroupActions: 'Quick actions',
    searchGroupFolders: 'Folders',
    searchGroupPayslips: 'Payslips',
    searchActionImportSub: 'Select PDF payslips from your computer',
    searchActionCreateFolderSub: 'Create a new folder in the vault',
    searchActionTheme: 'Toggle theme',
    searchActionThemeToLight: 'Switch to light mode',
    searchActionThemeToDark: 'Switch to dark mode',
    panel: 'Dashboard',
    folders: 'Folders',
    createFolder: 'Create folder',
    editName: 'Rename',
    delete: 'Delete',
    expandFolder: 'Expand',
    collapseFolder: 'Collapse',
    folderOptions: 'Folder options',
    accountMenu: 'Account menu',
    profile: 'Profile',
    appearance: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    language: 'Language',

    importPdfs: 'Import PDFs',
    importHere: 'Import here',
    importDemoToastTitle: 'Import PDFs',
    importDemoToastSub: 'Download the Windows app to import your own PDF payslips.',
    kpiPayslips: 'Payslips',
    kpiYears: 'Years',
    kpiLatestNet: 'Latest net',
    kpiLatestGross: 'Latest gross',
    chartTitle: 'Salary evolution',
    chartSubtitle: 'Monthly sum of values parsed from PDFs (sample data).',
    chartLegendLabel: 'Chart legend',
    chartNet: 'Net',
    chartGross: 'Gross',
    chartAriaLabel: 'Interactive chart of monthly net and gross salary evolution (sample data)',
    tableCaption: 'Annual summary of sample payslips. Select a year to open its receipts.',
    colYear: 'Year',
    colPayslips: 'Payslips',
    colTotalGross: 'Total Gross',
    colTotalNet: 'Total Net',
    colOpen: 'Open',
    openYearAria: 'Open sample payslips for',

    breadcrumbLabel: 'Folder breadcrumb',
    payslipSingular: 'payslip in this folder',
    payslipPlural: 'payslips in this folder',
    yearCountSingular: 'payslip',
    yearCountPlural: 'payslips',
    grossShort: 'Gross',
    netShort: 'Net',
    colFile: 'File',
    colPeriod: 'Period',
    colGross: 'Gross',
    colNet: 'Net',
    colActions: 'Actions',
    docActionsAria: 'Actions for',
    docMenuLabel: 'Payslip options',
    actionOpen: 'Open',
    actionRename: 'Rename',
    actionMove: 'Move to...',
    actionEditMeta: 'Edit metadata',
    actionReveal: 'Reveal in folder',
    actionDelete: 'Delete',
    docDemoToastSub: 'Available in the Windows app.',
    emptyFolderTitle: 'This folder is empty',
    emptyFolderDesc: 'Import PDF payslips or move files into this folder in the Windows app.',

    createFolderTitle: 'Create folder',
    createFolderPlaceholder: 'e.g. 2025 / Payslips 2025',
    renameFolderTitle: 'Rename folder',
    renameFolderPlaceholder: 'New folder name',
    deleteFolderTitle: 'Delete folder',
    deleteFolderDescPrefix: 'Are you sure you want to delete the folder',
    deleteFolderDescSuffix: 'You can undo this action from the notification.',
    cancel: 'Cancel',
    create: 'Create',
    save: 'Save',
    folderNameRequired: 'Please enter a folder name.',
    folderNameDuplicate: 'A folder with this name already exists.',

    folderCreatedTitle: 'Folder created',
    folderRenamedTitle: 'Folder renamed',
    folderDeletedTitle: 'Folder deleted',
    payslipDeletedTitle: 'Payslip deleted',
    undo: 'Undo',
    dismiss: 'Dismiss notification',

    profileSubtitle: 'Shown in the sidebar footer. All data is stored locally.',
    saveChanges: 'Save changes',
    profileNameLabel: 'Name',
    profileNameHint: 'Display name shown in the account menu.',
    profileNamePlaceholder: 'e.g. Jane Doe',
    profileNameError: 'Please enter your name.',
    profileSavedToastTitle: 'Profile saved',
    profileSavedToastSub: 'Changes applied in the live demo.',
    avatarLabel: 'Avatar',
    avatarHint: 'JPG, PNG or WebP up to 10 MB.',
    avatarChoose: 'Choose',
    avatarLogo: 'Logo',
    avatarAlt: 'Current avatar',
    avatarTooLargeError: 'Image exceeds the 10 MB limit.',
    avatarInvalidTypeError: 'Invalid format. Please use JPG, PNG or WebP.',
    avatarUpdatedToast: 'Avatar updated',
    avatarResetToast: 'Logo restored',
    appearanceHint: 'Choose the monochrome theme.',
    languageHint: 'Interface language.',
    vaultPathLabel: 'Payslips folder',
    vaultPathHint: 'Local vault location on your computer.',
    changeFolder: 'Change folder',
    openFolder: 'Open folder'
  },

  es: {
    openVaultFolder: 'Abrir carpeta de nóminas',
    versionLabel: 'Versión',
    checkUpdates: 'Buscar actualizaciones',
    checkingUpdates: 'Buscando actualizaciones…',
    noUpdatesAvailable: 'No hay actualizaciones disponibles.',
    windowMinimize: 'Minimizar ventana',
    windowMaximize: 'Maximizar ventana',
    windowClose: 'Cerrar ventana',
    windowDemoToastTitle: 'Modo demostración',
    windowDemoToastSub: 'Los controles de ventana funcionan en la aplicación de Windows.',
    openVaultToastTitle: 'Carpeta de nóminas',
    openVaultToastSub: 'C:\\Users\\Demo\\Documents\\ORDENADOS\\Cofre (modo demostración).',

    sidebarLabel: 'Barra lateral de la aplicación',
    navLabel: 'Navegación de la demo',
    goToPanel: 'Ir al Panel',
    collapseSidebar: 'Contraer barra lateral',
    expandSidebar: 'Expandir barra lateral',
    searchPlaceholderShort: 'Buscar…',
    searchAriaLabel: 'Buscar nóminas, carpetas y acciones (Ctrl+K)',
    searchInputPlaceholder: 'Buscar nóminas, carpetas o acciones…',
    searchDialogLabel: 'Buscar en el cofre',
    searchClose: 'Cerrar búsqueda',
    searchEmptyPrefix: 'Sin resultados para',
    searchGroupActions: 'Acciones rápidas',
    searchGroupFolders: 'Carpetas',
    searchGroupPayslips: 'Nóminas',
    searchActionImportSub: 'Seleccionar nóminas en PDF del ordenador',
    searchActionCreateFolderSub: 'Crear una nueva carpeta en el cofre',
    searchActionTheme: 'Cambiar tema',
    searchActionThemeToLight: 'Cambiar a modo claro',
    searchActionThemeToDark: 'Cambiar a modo oscuro',
    panel: 'Panel',
    folders: 'Carpetas',
    createFolder: 'Crear carpeta',
    editName: 'Cambiar nombre',
    delete: 'Eliminar',
    expandFolder: 'Expandir',
    collapseFolder: 'Contraer',
    folderOptions: 'Opciones de carpeta',
    accountMenu: 'Menú de cuenta',
    profile: 'Perfil',
    appearance: 'Aspecto',
    light: 'Claro',
    dark: 'Oscuro',
    language: 'Idioma',

    importPdfs: 'Importar PDFs',
    importHere: 'Importar aquí',
    importDemoToastTitle: 'Importar PDFs',
    importDemoToastSub: 'Descarga la aplicación de Windows para importar tus nóminas.',
    kpiPayslips: 'Nóminas',
    kpiYears: 'Años',
    kpiLatestNet: 'Último neto',
    kpiLatestGross: 'Último bruto',
    chartTitle: 'Evolución del salario',
    chartSubtitle: 'Suma mensual de los valores leídos en los PDF (datos ficticios).',
    chartLegendLabel: 'Leyenda del gráfico',
    chartNet: 'Neto',
    chartGross: 'Bruto',
    chartAriaLabel: 'Gráfico interactivo de evolución mensual del salario neto y bruto (datos ficticios)',
    tableCaption: 'Resumen anual de nóminas ficticias. Selecciona un año para abrir los recibos.',
    colYear: 'Año',
    colPayslips: 'Nóminas',
    colTotalGross: 'Total Bruto',
    colTotalNet: 'Total Neto',
    colOpen: 'Abrir',
    openYearAria: 'Abrir nóminas ficticias de',

    breadcrumbLabel: 'Ubicación de la carpeta',
    payslipSingular: 'nómina en esta carpeta',
    payslipPlural: 'nóminas en esta carpeta',
    yearCountSingular: 'nómina',
    yearCountPlural: 'nóminas',
    grossShort: 'Bruto',
    netShort: 'Neto',
    colFile: 'Archivo',
    colPeriod: 'Período',
    colGross: 'Bruto',
    colNet: 'Neto',
    colActions: 'Acciones',
    docActionsAria: 'Acciones para',
    docMenuLabel: 'Opciones de la nómina',
    actionOpen: 'Abrir',
    actionRename: 'Renombrar',
    actionMove: 'Mover a...',
    actionEditMeta: 'Editar metadatos',
    actionReveal: 'Mostrar en carpeta',
    actionDelete: 'Eliminar',
    docDemoToastSub: 'Disponible en la aplicación de Windows.',
    emptyFolderTitle: 'Esta carpeta está vacía',
    emptyFolderDesc: 'Importa nóminas en PDF o mueve archivos a esta carpeta en la app de Windows.',

    createFolderTitle: 'Crear carpeta',
    createFolderPlaceholder: 'Ej.: 2025 / Nóminas 2025',
    renameFolderTitle: 'Cambiar nombre',
    renameFolderPlaceholder: 'Nuevo nombre de la carpeta',
    deleteFolderTitle: 'Eliminar carpeta',
    deleteFolderDescPrefix: '¿Seguro que quieres eliminar la carpeta',
    deleteFolderDescSuffix: 'Puedes deshacer esta acción desde la notificación.',
    cancel: 'Cancelar',
    create: 'Crear',
    save: 'Guardar',
    folderNameRequired: 'Indica un nombre para la carpeta.',
    folderNameDuplicate: 'Ya existe una carpeta con ese nombre.',

    folderCreatedTitle: 'Carpeta creada',
    folderRenamedTitle: 'Nombre actualizado',
    folderDeletedTitle: 'Carpeta eliminada',
    payslipDeletedTitle: 'Nómina eliminada',
    undo: 'Deshacer',
    dismiss: 'Cerrar notificación',

    profileSubtitle: 'Se muestra en el pie de la barra lateral. Todos los datos se guardan localmente.',
    saveChanges: 'Guardar cambios',
    profileNameLabel: 'Nombre',
    profileNameHint: 'Nombre mostrado en el menú de cuenta.',
    profileNamePlaceholder: 'Ej.: Ana Silva',
    profileNameError: 'Indica tu nombre.',
    profileSavedToastTitle: 'Perfil guardado',
    profileSavedToastSub: 'Los cambios se han aplicado en la demostración.',
    avatarLabel: 'Avatar',
    avatarHint: 'JPG, PNG o WebP hasta 10 MB.',
    avatarChoose: 'Elegir',
    avatarLogo: 'Logotipo',
    avatarAlt: 'Avatar actual',
    avatarTooLargeError: 'La imagen supera el límite de 10 MB.',
    avatarInvalidTypeError: 'Formato no válido. Usa JPG, PNG o WebP.',
    avatarUpdatedToast: 'Avatar actualizado',
    avatarResetToast: 'Logotipo restaurado',
    appearanceHint: 'Elige el tema monocromático de la aplicación.',
    languageHint: 'Idioma de la interfaz.',
    vaultPathLabel: 'Carpeta de recibos',
    vaultPathHint: 'Ubicación del cofre local en tu ordenador.',
    changeFolder: 'Cambiar carpeta',
    openFolder: 'Abrir carpeta'
  },

  fr: {
    openVaultFolder: 'Ouvrir le dossier des bulletins',
    versionLabel: 'Version',
    checkUpdates: 'Vérifier les mises à jour',
    checkingUpdates: 'Vérification des mises à jour…',
    noUpdatesAvailable: 'Aucune mise à jour disponible.',
    windowMinimize: 'Réduire la fenêtre',
    windowMaximize: 'Agrandir la fenêtre',
    windowClose: 'Fermer la fenêtre',
    windowDemoToastTitle: 'Mode démonstration',
    windowDemoToastSub: 'Les commandes de fenêtre fonctionnent dans l’application Windows.',
    openVaultToastTitle: 'Dossier des bulletins',
    openVaultToastSub: 'C:\\Users\\Demo\\Documents\\ORDENADOS\\Cofre (mode démonstration).',

    sidebarLabel: 'Barre latérale de l’application',
    navLabel: 'Navigation de la démo',
    goToPanel: 'Aller au Tableau de bord',
    collapseSidebar: 'Réduire la barre latérale',
    expandSidebar: 'Développer la barre latérale',
    searchPlaceholderShort: 'Rechercher…',
    searchAriaLabel: 'Rechercher des bulletins, dossiers et actions (Ctrl+K)',
    searchInputPlaceholder: 'Rechercher des bulletins, dossiers ou actions…',
    searchDialogLabel: 'Rechercher dans le coffre',
    searchClose: 'Fermer la recherche',
    searchEmptyPrefix: 'Aucun résultat pour',
    searchGroupActions: 'Actions rapides',
    searchGroupFolders: 'Dossiers',
    searchGroupPayslips: 'Bulletins',
    searchActionImportSub: 'Sélectionner des bulletins PDF sur l’ordinateur',
    searchActionCreateFolderSub: 'Créer un nouveau dossier dans le coffre',
    searchActionTheme: 'Changer le thème',
    searchActionThemeToLight: 'Passer en mode clair',
    searchActionThemeToDark: 'Passer en mode sombre',
    panel: 'Tableau de bord',
    folders: 'Dossiers',
    createFolder: 'Créer un dossier',
    editName: 'Renommer',
    delete: 'Supprimer',
    expandFolder: 'Développer',
    collapseFolder: 'Réduire',
    folderOptions: 'Options du dossier',
    accountMenu: 'Menu du compte',
    profile: 'Profil',
    appearance: 'Apparence',
    light: 'Clair',
    dark: 'Sombre',
    language: 'Langue',

    importPdfs: 'Importer des PDF',
    importHere: 'Importer ici',
    importDemoToastTitle: 'Importer des PDF',
    importDemoToastSub: 'Téléchargez l’application Windows pour importer vos bulletins.',
    kpiPayslips: 'Bulletins',
    kpiYears: 'Années',
    kpiLatestNet: 'Dernier net',
    kpiLatestGross: 'Dernier brut',
    chartTitle: 'Évolution du salaire',
    chartSubtitle: 'Somme mensuelle des montants lus dans les PDF (données fictives).',
    chartLegendLabel: 'Légende du graphique',
    chartNet: 'Net',
    chartGross: 'Brut',
    chartAriaLabel: 'Graphique interactif de l’évolution mensuelle du salaire net et brut (données fictives)',
    tableCaption: 'Résumé annuel des bulletins fictifs. Sélectionnez une année pour ouvrir les fichiers.',
    colYear: 'Année',
    colPayslips: 'Bulletins',
    colTotalGross: 'Total Brut',
    colTotalNet: 'Total Net',
    colOpen: 'Ouvrir',
    openYearAria: 'Ouvrir les bulletins fictifs de',

    breadcrumbLabel: 'Fil d’Ariane du dossier',
    payslipSingular: 'bulletin dans ce dossier',
    payslipPlural: 'bulletins dans ce dossier',
    yearCountSingular: 'fiche',
    yearCountPlural: 'fiches',
    grossShort: 'Brut',
    netShort: 'Net',
    colFile: 'Fichier',
    colPeriod: 'Période',
    colGross: 'Brut',
    colNet: 'Net',
    colActions: 'Actions',
    docActionsAria: 'Actions pour',
    docMenuLabel: 'Options du bulletin',
    actionOpen: 'Ouvrir',
    actionRename: 'Renommer',
    actionMove: 'Déplacer vers...',
    actionEditMeta: 'Modifier les métadonnées',
    actionReveal: 'Afficher dans le dossier',
    actionDelete: 'Supprimer',
    docDemoToastSub: 'Disponible dans l’application Windows.',
    emptyFolderTitle: 'Ce dossier est vide',
    emptyFolderDesc: 'Importez des bulletins PDF ou déplacez des fichiers ici dans l’application Windows.',

    createFolderTitle: 'Créer un dossier',
    createFolderPlaceholder: 'Ex : 2025 / Bulletins 2025',
    renameFolderTitle: 'Renommer le dossier',
    renameFolderPlaceholder: 'Nouveau nom du dossier',
    deleteFolderTitle: 'Supprimer le dossier',
    deleteFolderDescPrefix: 'Voulez-vous vraiment supprimer le dossier',
    deleteFolderDescSuffix: 'Vous pouvez annuler cette action depuis la notification.',
    cancel: 'Annuler',
    create: 'Créer',
    save: 'Enregistrer',
    folderNameRequired: 'Veuillez saisir un nom de dossier.',
    folderNameDuplicate: 'Un dossier portant ce nom existe déjà.',

    folderCreatedTitle: 'Dossier créé',
    folderRenamedTitle: 'Nom mis à jour',
    folderDeletedTitle: 'Dossier supprimé',
    payslipDeletedTitle: 'Bulletin supprimé',
    undo: 'Annuler',
    dismiss: 'Fermer la notification',

    profileSubtitle: 'Affiché en bas de la barre latérale. Toutes les données restent locales.',
    saveChanges: 'Enregistrer',
    profileNameLabel: 'Nom',
    profileNameHint: 'Nom affiché dans le menu du compte.',
    profileNamePlaceholder: 'Ex. : Claire Moreau',
    profileNameError: 'Veuillez indiquer votre nom.',
    profileSavedToastTitle: 'Profil enregistré',
    profileSavedToastSub: 'Modifications appliquées dans la démonstration.',
    avatarLabel: 'Avatar',
    avatarHint: 'JPG, PNG ou WebP jusqu’à 10 Mo.',
    avatarChoose: 'Choisir',
    avatarLogo: 'Logo',
    avatarAlt: 'Avatar actuel',
    avatarTooLargeError: 'L’image dépasse la limite de 10 Mo.',
    avatarInvalidTypeError: 'Format invalide. Utilisez JPG, PNG ou WebP.',
    avatarUpdatedToast: 'Avatar mis à jour',
    avatarResetToast: 'Logo rétabli',
    appearanceHint: 'Choisissez le thème monochrome de l’application.',
    languageHint: 'Langue de l’interface.',
    vaultPathLabel: 'Dossier des bulletins',
    vaultPathHint: 'Emplacement du coffre local sur votre ordinateur.',
    changeFolder: 'Changer de dossier',
    openFolder: 'Ouvrir le dossier'
  },

  de: {
    openVaultFolder: 'Gehaltsordner öffnen',
    versionLabel: 'Version',
    checkUpdates: 'Nach Updates suchen',
    checkingUpdates: 'Suche nach Updates…',
    noUpdatesAvailable: 'Keine Updates verfügbar.',
    windowMinimize: 'Fenster minimieren',
    windowMaximize: 'Fenster maximieren',
    windowClose: 'Fenster schließen',
    windowDemoToastTitle: 'Demomodus',
    windowDemoToastSub: 'Fenstersteuerungen sind in der Windows-App aktiv.',
    openVaultToastTitle: 'Gehaltsordner',
    openVaultToastSub: 'C:\\Users\\Demo\\Documents\\ORDENADOS\\Cofre (Demomodus).',

    sidebarLabel: 'Anwendungs-Seitenleiste',
    navLabel: 'Demo-Navigation',
    goToPanel: 'Zum Dashboard',
    collapseSidebar: 'Seitenleiste einklappen',
    expandSidebar: 'Seitenleiste ausklappen',
    searchPlaceholderShort: 'Suchen…',
    searchAriaLabel: 'Abrechnungen, Ordner und Aktionen suchen (Strg+K)',
    searchInputPlaceholder: 'Abrechnungen, Ordner oder Aktionen suchen…',
    searchDialogLabel: 'Tresor durchsuchen',
    searchClose: 'Suche schließen',
    searchEmptyPrefix: 'Keine Ergebnisse für',
    searchGroupActions: 'Schnellaktionen',
    searchGroupFolders: 'Ordner',
    searchGroupPayslips: 'Abrechnungen',
    searchActionImportSub: 'PDF-Abrechnungen vom Computer auswählen',
    searchActionCreateFolderSub: 'Neuen Ordner im Tresor erstellen',
    searchActionTheme: 'Design wechseln',
    searchActionThemeToLight: 'Zum hellen Modus wechseln',
    searchActionThemeToDark: 'Zum dunklen Modus wechseln',
    panel: 'Dashboard',
    folders: 'Ordner',
    createFolder: 'Ordner erstellen',
    editName: 'Umbenennen',
    delete: 'Löschen',
    expandFolder: 'Aufklappen',
    collapseFolder: 'Zuklappen',
    folderOptions: 'Ordneroptionen',
    accountMenu: 'Kontomenü',
    profile: 'Profil',
    appearance: 'Erscheinungsbild',
    light: 'Hell',
    dark: 'Dunkel',
    language: 'Sprache',

    importPdfs: 'PDFs importieren',
    importHere: 'Hier importieren',
    importDemoToastTitle: 'PDFs importieren',
    importDemoToastSub: 'Laden Sie die Windows-App herunter, um eigene PDFs zu importieren.',
    kpiPayslips: 'Abrechnungen',
    kpiYears: 'Jahre',
    kpiLatestNet: 'Letztes Netto',
    kpiLatestGross: 'Letztes Brutto',
    chartTitle: 'Gehaltsentwicklung',
    chartSubtitle: 'Monatliche Summe der aus PDFs gelesenen Werte (Beispieldaten).',
    chartLegendLabel: 'Diagrammlegende',
    chartNet: 'Netto',
    chartGross: 'Brutto',
    chartAriaLabel: 'Interaktives Diagramm der monatlichen Netto- und Bruttogehaltsentwicklung (Beispieldaten)',
    tableCaption: 'Jahresübersicht der Beispielabrechnungen. Wählen Sie ein Jahr aus.',
    colYear: 'Jahr',
    colPayslips: 'Abrechnungen',
    colTotalGross: 'Gesamt Brutto',
    colTotalNet: 'Gesamt Netto',
    colOpen: 'Öffnen',
    openYearAria: 'Beispielabrechnungen öffnen für',

    breadcrumbLabel: 'Ordnerpfad',
    payslipSingular: 'Abrechnung in diesem Ordner',
    payslipPlural: 'Abrechnungen in diesem Ordner',
    yearCountSingular: 'Abrechnung',
    yearCountPlural: 'Abrechnungen',
    grossShort: 'Brutto',
    netShort: 'Netto',
    colFile: 'Datei',
    colPeriod: 'Zeitraum',
    colGross: 'Brutto',
    colNet: 'Netto',
    colActions: 'Aktionen',
    docActionsAria: 'Aktionen für',
    docMenuLabel: 'Abrechnungsoptionen',
    actionOpen: 'Öffnen',
    actionRename: 'Umbenennen',
    actionMove: 'Verschieben nach...',
    actionEditMeta: 'Metadaten bearbeiten',
    actionReveal: 'Im Ordner anzeigen',
    actionDelete: 'Löschen',
    docDemoToastSub: 'In der Windows-App verfügbar.',
    emptyFolderTitle: 'Dieser Ordner ist leer',
    emptyFolderDesc: 'Importieren Sie PDF-Abrechnungen oder verschieben Sie Dateien in der Windows-App.',

    createFolderTitle: 'Ordner erstellen',
    createFolderPlaceholder: 'z. B. 2025 / Abrechnungen 2025',
    renameFolderTitle: 'Ordner umbenennen',
    renameFolderPlaceholder: 'Neuer Ordnername',
    deleteFolderTitle: 'Ordner löschen',
    deleteFolderDescPrefix: 'Möchten Sie den Ordner wirklich löschen:',
    deleteFolderDescSuffix: 'Sie können dies über die Benachrichtigung rückgängig machen.',
    cancel: 'Abbrechen',
    create: 'Erstellen',
    save: 'Speichern',
    folderNameRequired: 'Bitte geben Sie einen Ordnernamen ein.',
    folderNameDuplicate: 'Ein Ordner mit diesem Namen existiert bereits.',

    folderCreatedTitle: 'Ordner erstellt',
    folderRenamedTitle: 'Name aktualisiert',
    folderDeletedTitle: 'Ordner gelöscht',
    payslipDeletedTitle: 'Abrechnung gelöscht',
    undo: 'Rückgängig',
    dismiss: 'Benachrichtigung schließen',

    profileSubtitle: 'Wird unten in der Seitenleiste angezeigt. Alle Daten bleiben lokal.',
    saveChanges: 'Änderungen speichern',
    profileNameLabel: 'Name',
    profileNameHint: 'Anzeigename im Kontomenü.',
    profileNamePlaceholder: 'z. B. Anna Weber',
    profileNameError: 'Bitte geben Sie Ihren Namen ein.',
    profileSavedToastTitle: 'Profil gespeichert',
    profileSavedToastSub: 'Änderungen in der Demo übernommen.',
    avatarLabel: 'Avatar',
    avatarHint: 'JPG, PNG oder WebP bis 10 MB.',
    avatarChoose: 'Auswählen',
    avatarLogo: 'Logo',
    avatarAlt: 'Aktueller Avatar',
    avatarTooLargeError: 'Das Bild überschreitet das Limit von 10 MB.',
    avatarInvalidTypeError: 'Ungültiges Format. Bitte JPG, PNG oder WebP verwenden.',
    avatarUpdatedToast: 'Avatar aktualisiert',
    avatarResetToast: 'Logo wiederhergestellt',
    appearanceHint: 'Monochromes Design der App auswählen.',
    languageHint: 'Sprache der Oberfläche.',
    vaultPathLabel: 'Abrechnungsordner',
    vaultPathHint: 'Speicherort des lokalen Tresors auf dem PC.',
    changeFolder: 'Ordner ändern',
    openFolder: 'Ordner öffnen'
  }
}

/**
 * Dados 100% fictícios para demonstração na landing page (2024–2026).
 * Não contêm qualquer informação salarial ou pessoal real.
 */
export const DEMO_PAYSLIPS: DemoPayslip[] = [
  // 2024
  { id: '2024-01', year: 2024, month: 1, fileName: 'Talão de Vencimento - Janeiro.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-02', year: 2024, month: 2, fileName: 'Talão de Vencimento - Fevereiro.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-03', year: 2024, month: 3, fileName: 'Talão de Vencimento - Março.pdf', grossAmount: 1620, netAmount: 1242 },
  { id: '2024-04', year: 2024, month: 4, fileName: 'Talão de Vencimento - Abril.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-05', year: 2024, month: 5, fileName: 'Talão de Vencimento - Maio.pdf', grossAmount: 1610, netAmount: 1236 },
  { id: '2024-06', year: 2024, month: 6, fileName: 'Talão de Vencimento - Junho.pdf', grossAmount: 2940, netAmount: 2180, note: 'Inclui sub. de férias' },
  { id: '2024-07', year: 2024, month: 7, fileName: 'Talão de Vencimento - Julho.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-08', year: 2024, month: 8, fileName: 'Talão de Vencimento - Agosto.pdf', grossAmount: 1605, netAmount: 1232 },
  { id: '2024-09', year: 2024, month: 9, fileName: 'Talão de Vencimento - Setembro.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-10', year: 2024, month: 10, fileName: 'Talão de Vencimento - Outubro.pdf', grossAmount: 1640, netAmount: 1255 },
  { id: '2024-11', year: 2024, month: 11, fileName: 'Talão de Vencimento - Novembro.pdf', grossAmount: 2940, netAmount: 2180, note: 'Inclui sub. de Natal' },
  { id: '2024-12', year: 2024, month: 12, fileName: 'Talão de Vencimento - Dezembro.pdf', grossAmount: 1595, netAmount: 1226 },

  // 2025
  { id: '2025-01', year: 2025, month: 1, fileName: 'Talão de Vencimento - Janeiro.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-02', year: 2025, month: 2, fileName: 'Talão de Vencimento - Fevereiro.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-03', year: 2025, month: 3, fileName: 'Talão de Vencimento - Março.pdf', grossAmount: 1690, netAmount: 1294 },
  { id: '2025-04', year: 2025, month: 4, fileName: 'Talão de Vencimento - Abril.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-05', year: 2025, month: 5, fileName: 'Talão de Vencimento - Maio.pdf', grossAmount: 1715, netAmount: 1310 },
  { id: '2025-06', year: 2025, month: 6, fileName: 'Talão de Vencimento - Junho.pdf', grossAmount: 3095, netAmount: 2295, note: 'Inclui sub. de férias' },
  { id: '2025-07', year: 2025, month: 7, fileName: 'Talão de Vencimento - Julho.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-08', year: 2025, month: 8, fileName: 'Talão de Vencimento - Agosto.pdf', grossAmount: 1680, netAmount: 1286 },
  { id: '2025-09', year: 2025, month: 9, fileName: 'Talão de Vencimento - Setembro.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-10', year: 2025, month: 10, fileName: 'Talão de Vencimento - Outubro.pdf', grossAmount: 1725, netAmount: 1318 },
  { id: '2025-11', year: 2025, month: 11, fileName: 'Talão de Vencimento - Novembro.pdf', grossAmount: 3095, netAmount: 2295, note: 'Inclui sub. de Natal' },
  { id: '2025-12', year: 2025, month: 12, fileName: 'Talão de Vencimento - Dezembro.pdf', grossAmount: 1690, netAmount: 1294 },

  // 2026
  { id: '2026-01', year: 2026, month: 1, fileName: 'Talão de Vencimento - Janeiro.pdf', grossAmount: 1740, netAmount: 1332 },
  { id: '2026-02', year: 2026, month: 2, fileName: 'Talão de Vencimento - Fevereiro.pdf', grossAmount: 1740, netAmount: 1332 },
  { id: '2026-03', year: 2026, month: 3, fileName: 'Talão de Vencimento - Março.pdf', grossAmount: 1790, netAmount: 1368 }
]
