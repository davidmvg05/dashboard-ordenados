import { setThemeToggleLabels, type ThemeToggleLabels } from './theme'

export type SiteLocale = 'de' | 'en' | 'es' | 'fr' | 'pt'

export interface SiteLocaleOption {
  readonly code: SiteLocale
  readonly label: string
  readonly htmlLang: string
}

export const SITE_LOCALES: readonly SiteLocaleOption[] = [
  { code: 'de', label: 'Deutsch', htmlLang: 'de' },
  { code: 'en', label: 'English', htmlLang: 'en' },
  { code: 'es', label: 'Español', htmlLang: 'es' },
  { code: 'fr', label: 'Français', htmlLang: 'fr' },
  { code: 'pt', label: 'Português', htmlLang: 'pt-PT' }
] as const

const LANG_STORAGE_KEY = 'ordenados-website-lang'
export const SITE_LOCALE_EVENT = 'ordenados:site-locale-change'
const DEFAULT_LOCALE: SiteLocale = 'en'

export type I18nKey =
  | 'skipLink'
  | 'navDashboard'
  | 'navFeatures'
  | 'navLogo'
  | 'downloadLabel'
  | 'downloadComingSoon'
  | 'downloadChoosePlatform'
  | 'downloadUnsignedTip'
  | 'downloadUnsignedNoteBefore'
  | 'downloadUnsignedNoteLink'
  | 'downloadUnsignedNoteAfter'
  | 'footerPrivacy'
  | 'footerContact'
  | 'footerPortfolio'
  | 'footerCreditPrefix'
  | 'heroSubtitle'
  | 'heroVideoFallback'
  | 'demoTitle'
  | 'featuresTitle'
  | 'feature1Title'
  | 'feature1Desc'
  | 'feature2Title'
  | 'feature2Desc'
  | 'feature3Title'
  | 'feature3DescBefore'
  | 'feature3DescAfter'
  | 'feature4Title'
  | 'feature4Desc'
  | 'logoStoryTitle'
  | 'logoStoryP1'
  | 'logoStoryNote'
  | 'ctaTitle'
  | 'ctaSubtitle'
  | 'privacyTitle'
  | 'privacyLead'
  | 'privacyS1Title'
  | 'privacyS1Body'
  | 'privacyS2Title'
  | 'privacyS2Body'
  | 'privacyS2Li1'
  | 'privacyS2Li2'
  | 'privacyS2Li3'
  | 'privacyS3Title'
  | 'privacyS3P1'
  | 'privacyS3P2Before'
  | 'privacyS3P2After'
  | 'privacyS3P3'
  | 'privacyS4Title'
  | 'privacyS4P1Before'
  | 'privacyS4P1After'
  | 'privacyS4P2Before'
  | 'privacyS4P2After'
  | 'privacyBack'
  | 'contactTitle'
  | 'contactLead'
  | 'contactEmailLabel'
  | 'contactEmailPlaceholder'
  | 'contactMessageLabel'
  | 'contactMessagePlaceholder'
  | 'contactSubmit'
  | 'contactSending'
  | 'contactErrEmailRequired'
  | 'contactErrEmailInvalid'
  | 'contactErrMessageRequired'
  | 'contactErrMessageMax'
  | 'contactErrOffline'
  | 'contactErrTimeout'
  | 'contactErrGeneric'
  | 'contactSuccessText'
  | 'contactBackHome'
  | 'notFoundTitle'
  | 'notFoundLead'
  | 'notFoundBack'

interface LocaleBundle {
  readonly htmlLang: string
  readonly featuresSlug: string
  readonly contactSlug: string
  readonly privacySlug: string
  readonly meta: {
    readonly homeTitle: string
    readonly homeDescription: string
    readonly privacyTitle: string
    readonly privacyDescription: string
    readonly contactTitle: string
    readonly contactDescription: string
    readonly notFoundTitle: string
    readonly notFoundDescription: string
  }
  readonly heroTitle: {
    readonly prefix: string
    readonly suffix: string
  }
  readonly aria: {
    readonly brandLink: string
    readonly headerNav: string
    readonly heroVideo: string
    readonly footerLinks: string
    readonly langToggle: string
    readonly langTitle: string
  }
  readonly themeLabels: ThemeToggleLabels
  readonly strings: Readonly<Record<I18nKey, string>>
}

const TRANSLATIONS: Readonly<Record<SiteLocale, LocaleBundle>> = {
  de: {
    htmlLang: 'de',
    featuresSlug: 'funktionen',
    contactSlug: 'kontakt',
    privacySlug: 'datenschutzerklaerung',
    meta: {
      homeTitle: 'ORDENADOS',
      homeDescription:
        'Lokale Windows-Desktop-App, die Ihre Gehaltsabrechnungen im PDF-Format liest, organisiert und zusammenfasst. 100 % privat, ohne Cloud und ohne Konten.',
      privacyTitle: 'ORDENADOS | Datenschutzerklärung',
      privacyDescription:
        'Datenschutzerklärung der Windows-Desktop-App ORDENADOS und ihrer offiziellen Website. 100 % lokal, ohne Cloud, ohne Konten und ohne Tracking.',
      contactTitle: 'ORDENADOS | Kontakt',
      contactDescription:
        'Freiwilliges Kontaktformular für Fragen, Vorschläge oder Feedback zur Desktop-App ORDENADOS.',
      notFoundTitle: 'ORDENADOS | Seite nicht gefunden',
      notFoundDescription:
        'Die angeforderte Seite wurde auf der ORDENADOS-Website nicht gefunden.'
    },
    heroTitle: {
      prefix: 'Ihre Gehaltsabrechnungen mit ',
      suffix: ' auf Ihrem PC organisiert.'
    },
    aria: {
      brandLink: 'ORDENADOS, zurück zum Anfang',
      headerNav: 'Hauptnavigation',
      heroVideo: 'Demo-Video der Desktop-App ORDENADOS',
      footerLinks: 'Links von David Gomes',
      langToggle: 'Sprache auswählen',
      langTitle: 'Sprache'
    },
    themeLabels: {
      toLight: 'Zum hellen Modus wechseln',
      toDark: 'Zum dunklen Modus wechseln',
      titleLight: 'Heller Modus',
      titleDark: 'Dunkler Modus'
    },
    strings: {
      skipLink: 'Zum Inhalt springen',
      navDashboard: 'Dashboard',
      navFeatures: 'Funktionen',
      navLogo: 'O?',
      downloadLabel: 'Herunterladen',
      downloadComingSoon: 'Demnächst',
      downloadChoosePlatform: 'Download-Plattform auswählen',
      downloadUnsignedTip:
        'Unsignierter Windows-Installer (kann SmartScreen oder Smart App Control auslösen). Prüfen Sie die SHA-256-Prüfsummen oder erstellen Sie selbst aus dem Quellcode (README).',
      downloadUnsignedNoteBefore:
        'Unsignierter Windows-Installer — kann SmartScreen auslösen. ',
      downloadUnsignedNoteLink: 'SHA-256 prüfen oder selbst erstellen',
      downloadUnsignedNoteAfter: '.',
      footerPrivacy: 'Datenschutzerklärung',
      footerContact: 'Kontakt',
      footerPortfolio: 'Portfolio',
      footerCreditPrefix: 'Erstellt von ',
      heroSubtitle:
        'Eine minimalistische Desktop-App für Windows, die Ihre PDF-Gehaltsabrechnungen liest, nach Jahren ordnet und Ihre Gehaltsentwicklung anzeigt, ohne Cloud und ohne Konten.',
      heroVideoFallback: 'Ihr Browser unterstützt keine HTML5-Videowiedergabe.',
      demoTitle: 'Dashboard ausprobieren',
      featuresTitle: 'Einfach, privat und auf Langlebigkeit ausgelegt',
      feature1Title: '100 % Lokal und Privat',
      feature1Desc:
        'Alle Abrechnungen bleiben in einem lokalen Tresor auf Ihrem Computer. Ohne Cloud, ohne Konten und ohne Datenweitergabe.',
      feature2Title: 'Automatisches PDF-Auslesen',
      feature2Desc:
        'Lokale Extraktion von Jahr, Monat, Brutto- und Nettobetrag direkt aus dem Text jeder Gehaltsabrechnung.',
      feature3Title: 'Ordnung nach Jahren',
      feature3DescBefore:
        'Klare Jahresstruktur ohne unnötige Unterordner und Sofortsuche mit ',
      feature3DescAfter: '.',
      feature4Title: 'Leicht und schnell',
      feature4Desc:
        'Optimiertes Electron, geringer RAM-Verbrauch und ein einfacher Windows-NSIS-Installer für Installation und Updates.',
      logoStoryTitle: 'Die Idee hinter dem Logo',
      logoStoryP1:
        'Bei Ordenados geht es um Geld, und Gehälter werden in Euro ausgezahlt. Deshalb basiert die Marke auf dem Buchstaben O von Ordenados, gestaltet im Stil der künftigen Euro-Banknoten der Europäischen Union mit Vogelmotiven und feinen Sicherheitslinien (Guilloche).',
      logoStoryNote:
        'Als eigenständiges Markenzeichen für ORDENADOS neu gestaltet — für klare Lesbarkeit in jeder Größe, vom Windows-App-Symbol bis zur Website.',
      ctaTitle: 'Bereit, Ihre Abrechnungen zu ordnen?',
      ctaSubtitle:
        'Laden Sie den offiziellen Windows-Installer herunter und bewahren Sie Ihren gesamten Verlauf sicher auf Ihrem Computer auf.',
      privacyTitle: 'Datenschutzerklärung',
      privacyLead:
        'Ihre Privatsphäre ist ein Grundprinzip des Projekts ORDENADOS. Diese Seite erklärt direkt, wie Daten in der Desktop-App und auf dieser Website verarbeitet werden.',
      privacyS1Title: '1. Über das Projekt ORDENADOS',
      privacyS1Body:
        'ORDENADOS ist eine lokale Windows-Desktop-App zum Lesen, Organisieren und Zusammenfassen von Gehaltsabrechnungen im PDF-Format nach Jahren, damit Sie Ihre Gehaltsentwicklung einfach und schnell auf Ihrem eigenen Computer verfolgen können.',
      privacyS2Title: '2. Datenschutz in der Anwendung',
      privacyS2Body:
        'Die Anwendung arbeitet zu 100 % lokal. Alle PDF-Dateien, Indizes und Metadaten bleiben ausschließlich im lokalen Tresor auf Ihrem Computer.',
      privacyS2Li1:
        'Kein Cloud-Speicher und keine Synchronisierung mit externen Servern.',
      privacyS2Li2:
        'Keine Kontoerstellung, keine Anmeldung und keine Erhebung personenbezogener Daten.',
      privacyS2Li3:
        'Keine Telemetrie, keine Nutzungsstatistiken und kein Versand von Dateien an Dritte.',
      privacyS3Title: '3. Datenschutz auf dieser Website',
      privacyS3P1:
        'Diese Website ist eine statische Präsentations- und Demoseite mit fiktiven Daten. Wir verwenden keine Tracking-Cookies, keine Werbung und keine Analyse-Tools.',
      privacyS3P2Before: 'Wir nutzen lediglich ',
      privacyS3P2After:
        ' Ihres Browsers, um Ihre Design-, Sprach- und Download-Plattform-Einstellungen lokal auf Ihrem Gerät zu speichern.',
      privacyS3P3:
        'Das freiwillige Kontaktformular (auf dieser Website und in der App) nutzt Web3Forms nur dann, wenn Sie sich für den Versand einer Nachricht entscheiden. Es werden keine Dateien oder Tresordaten gesendet.',
      privacyS4Title: '4. Open Source und Integritätsprüfung',
      privacyS4P1Before:
        'Der Quellcode des Projekts ist zur Prüfung und Transparenz öffentlich auf ',
      privacyS4P1After: ' verfügbar.',
      privacyS4P2Before:
        'Jede Veröffentlichung enthält SHA-256-Prüfsummen (',
      privacyS4P2After:
        ') auf GitHub Releases, damit Sie die Integrität der Downloads überprüfen oder direkt aus dem öffentlichen Quellcode erstellen können.',
      privacyBack: 'Zurück zur Startseite',
      contactTitle: 'Kontakt',
      contactLead:
        'Haben Sie Fragen, Vorschläge oder einen Fehler gefunden? Senden Sie eine direkte Nachricht.',
      contactEmailLabel: 'E-Mail',
      contactEmailPlaceholder: 'name@beispiel.de',
      contactMessageLabel: 'Nachricht',
      contactMessagePlaceholder: 'Schreiben Sie hier Ihre Nachricht...',
      contactSubmit: 'Nachricht senden',
      contactSending: 'Wird gesendet...',
      contactErrEmailRequired: 'Bitte geben Sie Ihre E-Mail-Adresse ein.',
      contactErrEmailInvalid: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
      contactErrMessageRequired: 'Bitte geben Sie eine Nachricht ein.',
      contactErrMessageMax: 'Die Nachricht darf maximal 4000 Zeichen lang sein.',
      contactErrOffline: 'Keine Internetverbindung. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
      contactErrTimeout: 'Die Anfrage hat zu lange gedauert. Bitte versuchen Sie es erneut.',
      contactErrGeneric: 'Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.',
      contactSuccessText: 'Vielen Dank! Ihre Nachricht wurde erfolgreich gesendet.',
      contactBackHome: 'Zurück zur Startseite',
      notFoundTitle: 'Seite nicht gefunden',
      notFoundLead: 'Die gesuchte Seite existiert nicht oder wurde verschoben.',
      notFoundBack: 'Zur Startseite'
    }
  },
  en: {
    htmlLang: 'en',
    featuresSlug: 'features',
    contactSlug: 'contact',
    privacySlug: 'privacy-policy',
    meta: {
      homeTitle: 'ORDENADOS',
      homeDescription:
        'Local desktop app for Windows that reads, organizes, and summarizes your PDF payslips. 100% private, with no cloud and no accounts.',
      privacyTitle: 'ORDENADOS | Privacy Policy',
      privacyDescription:
        'Privacy policy for the ORDENADOS Windows desktop app and its official website. 100% local, no cloud, no accounts, and no tracking.',
      contactTitle: 'ORDENADOS | Contact',
      contactDescription:
        'Voluntary contact form for questions, suggestions, or feedback about the ORDENADOS desktop application.',
      notFoundTitle: 'ORDENADOS | Page not found',
      notFoundDescription:
        'The requested page could not be found on the ORDENADOS website.'
    },
    heroTitle: {
      prefix: 'Your payslips organized with ',
      suffix: ' on your PC.'
    },
    aria: {
      brandLink: 'ORDENADOS, back to top',
      headerNav: 'Main navigation',
      heroVideo: 'Demo video of the ORDENADOS desktop application',
      footerLinks: 'Links by David Gomes',
      langToggle: 'Select language',
      langTitle: 'Language'
    },
    themeLabels: {
      toLight: 'Switch to light mode',
      toDark: 'Switch to dark mode',
      titleLight: 'Light mode',
      titleDark: 'Dark mode'
    },
    strings: {
      skipLink: 'Skip to content',
      navDashboard: 'Dashboard',
      navFeatures: 'Features',
      navLogo: 'O?',
      downloadLabel: 'Download',
      downloadComingSoon: 'Coming soon',
      downloadChoosePlatform: 'Choose download platform',
      downloadUnsignedTip:
        'Unsigned Windows installer (may trigger SmartScreen or Smart App Control). Verify via SHA-256 checksums or build from source in the README.',
      downloadUnsignedNoteBefore:
        'Unsigned Windows installer — may trigger SmartScreen. ',
      downloadUnsignedNoteLink: 'Verify SHA-256 or build from source',
      downloadUnsignedNoteAfter: '.',
      footerPrivacy: 'Privacy Policy',
      footerContact: 'Contact',
      footerPortfolio: 'Portfolio',
      footerCreditPrefix: 'Made by ',
      heroSubtitle:
        'A minimalist desktop app for Windows that reads your PDF payslips, organizes them by year, and shows your salary evolution, with no cloud and no accounts.',
      heroVideoFallback: 'Your browser does not support HTML5 video playback.',
      demoTitle: 'Try the Dashboard',
      featuresTitle: 'Simple, private, and built to last',
      feature1Title: '100% Local and Private',
      feature1Desc:
        'Every payslip stays in a local vault on your computer. No cloud, no accounts, and no data sharing.',
      feature2Title: 'Automatic PDF Reading',
      feature2Desc:
        'Local extraction of year, month, gross, and net amounts directly from the text inside each payslip.',
      feature3Title: 'Organized by Year',
      feature3DescBefore:
        'Clean yearly structure without unnecessary subfolders, with instant search via ',
      feature3DescAfter: '.',
      feature4Title: 'Light and Fast',
      feature4Desc:
        'Optimized Electron shell, low RAM footprint, and a simple Windows NSIS installer to install and update.',
      logoStoryTitle: 'The story behind the logo',
      logoStoryP1:
        'Ordenados is about money, and salaries arrive in Euros. That is why the mark starts from the letter O in Ordenados, shaped with the aesthetic of the upcoming Euro banknotes in the European Union, featuring bird motifs and fine security lines (guilloche).',
      logoStoryNote:
        'Redesigned as a dedicated brand mark for ORDENADOS, crafted for crisp legibility at every size, from the Windows app icon to the website.',
      ctaTitle: 'Ready to organize your payslips?',
      ctaSubtitle:
        'Download the official Windows installer and keep your entire salary history safe on your computer.',
      privacyTitle: 'Privacy Policy',
      privacyLead:
        'Your privacy is a core principle of the ORDENADOS project. This page explains clearly how data is handled in the desktop application and on this website.',
      privacyS1Title: '1. About the ORDENADOS project',
      privacyS1Body:
        'ORDENADOS is a local desktop application for Windows designed to read, organize, and summarize PDF payslips by year, letting you view your salary evolution quickly and simply on your own computer.',
      privacyS2Title: '2. Privacy in the application',
      privacyS2Body:
        'The application runs 100% locally. All PDF files, indexes, and metadata remain exclusively in the local vault on your computer.',
      privacyS2Li1:
        'No cloud storage and no synchronization with external servers.',
      privacyS2Li2:
        'No account creation, sign-in, or collection of personal data.',
      privacyS2Li3:
        'No telemetry, usage analytics, or file uploads to third parties.',
      privacyS3Title: '3. Privacy on this website',
      privacyS3P1:
        'This website is a static presentation and interactive demo page using fictional data. We do not use tracking cookies, advertising, or analytics tools.',
      privacyS3P2Before: 'We only use your browser ',
      privacyS3P2After:
        ' to store your theme, language, and download platform preferences, which stay strictly on your device.',
      privacyS3P3:
        'The voluntary contact form (on this website and in the desktop app) uses Web3Forms solely when you choose to send a message. Only your email address and message are transmitted; no files or vault data are ever sent.',
      privacyS4Title: '4. Open source and integrity verification',
      privacyS4P1Before:
        'The project source code is publicly available on ',
      privacyS4P1After: ' for audit and transparency.',
      privacyS4P2Before:
        'Every release publishes SHA-256 checksums (',
      privacyS4P2After:
        ') on GitHub Releases so you can verify the integrity of every download or build from the public source code.',
      privacyBack: 'Back to home page',
      contactTitle: 'Contact',
      contactLead:
        'Have a question, suggestion, or spotted an issue? Send a direct message.',
      contactEmailLabel: 'Email',
      contactEmailPlaceholder: 'name@example.com',
      contactMessageLabel: 'Message',
      contactMessagePlaceholder: 'Write your message here...',
      contactSubmit: 'Send message',
      contactSending: 'Sending...',
      contactErrEmailRequired: 'Please enter your email address.',
      contactErrEmailInvalid: 'Please enter a valid email address.',
      contactErrMessageRequired: 'Please enter a message.',
      contactErrMessageMax: 'The message must be at most 4000 characters long.',
      contactErrOffline: 'No internet connection. Please check your connection and try again.',
      contactErrTimeout: 'The request timed out. Please try again.',
      contactErrGeneric: 'Could not send the message. Please try again later.',
      contactSuccessText: 'Thank you! Your message has been sent successfully.',
      contactBackHome: 'Back to home page',
      notFoundTitle: 'Page not found',
      notFoundLead: 'The page you are looking for does not exist or has been moved.',
      notFoundBack: 'Back to home'
    }
  },
  es: {
    htmlLang: 'es',
    featuresSlug: 'funciones',
    contactSlug: 'contacto',
    privacySlug: 'politica-de-privacidad',
    meta: {
      homeTitle: 'ORDENADOS',
      homeDescription:
        'Aplicación de escritorio local para Windows que lee, organiza y resume tus nóminas en PDF. 100 % privada, sin nube ni cuentas.',
      privacyTitle: 'ORDENADOS | Política de Privacidad',
      privacyDescription:
        'Política de privacidad de la aplicación de escritorio ORDENADOS y de su sitio web oficial. 100 % local, sin nube, sin cuentas y sin rastreo.',
      contactTitle: 'ORDENADOS | Contacto',
      contactDescription:
        'Formulario de contacto voluntario para dudas, sugerencias o comentarios sobre la aplicación de escritorio ORDENADOS.',
      notFoundTitle: 'ORDENADOS | Página no encontrada',
      notFoundDescription:
        'La página solicitada no se encontró en el sitio web de ORDENADOS.'
    },
    heroTitle: {
      prefix: 'Tus nóminas organizadas con ',
      suffix: ' en tu PC.'
    },
    aria: {
      brandLink: 'ORDENADOS, volver al inicio',
      headerNav: 'Navegación principal',
      heroVideo: 'Vídeo de demostración de la aplicación de escritorio ORDENADOS',
      footerLinks: 'Enlaces de David Gomes',
      langToggle: 'Seleccionar idioma',
      langTitle: 'Idioma'
    },
    themeLabels: {
      toLight: 'Cambiar a modo claro',
      toDark: 'Cambiar a modo oscuro',
      titleLight: 'Modo claro',
      titleDark: 'Modo oscuro'
    },
    strings: {
      skipLink: 'Saltar al contenido',
      navDashboard: 'Dashboard',
      navFeatures: 'Funciones',
      navLogo: 'O?',
      downloadLabel: 'Descargar',
      downloadComingSoon: 'Próximamente',
      downloadChoosePlatform: 'Elegir plataforma de descarga',
      downloadUnsignedTip:
        'Instalador de Windows sin firma (puede activar SmartScreen o Smart App Control). Verifica las sumas SHA-256 o compila desde el código fuente en el README.',
      downloadUnsignedNoteBefore:
        'Instalador de Windows sin firma — puede activar SmartScreen. ',
      downloadUnsignedNoteLink: 'Verificar SHA-256 o compilar desde el código',
      downloadUnsignedNoteAfter: '.',
      footerPrivacy: 'Política de Privacidad',
      footerContact: 'Contacto',
      footerPortfolio: 'Portafolio',
      footerCreditPrefix: 'Creado por ',
      heroSubtitle:
        'Una aplicación de escritorio minimalista para Windows que lee tus nóminas en PDF, las organiza por año y muestra tu evolución salarial, sin nube ni cuentas.',
      heroVideoFallback: 'Tu navegador no admite la reproducción de vídeo HTML5.',
      demoTitle: 'Prueba el Panel',
      featuresTitle: 'Simple, privada y pensada para durar',
      feature1Title: '100 % Local y Privada',
      feature1Desc:
        'Todas las nóminas permanecen en una bóveda local en tu ordenador. Sin nube, sin cuentas y sin compartir datos.',
      feature2Title: 'Lectura automática de PDF',
      feature2Desc:
        'Extracción local del año, mes, importe bruto y neto directamente desde el texto interno de cada nómina.',
      feature3Title: 'Organización por año',
      feature3DescBefore:
        'Estructura limpia por año, sin subcarpetas innecesarias, con búsqueda instantánea mediante ',
      feature3DescAfter: '.',
      feature4Title: 'Ligera y rápida',
      feature4Desc:
        'Electron optimizado, bajo consumo de RAM e instalador Windows NSIS sencillo de instalar y actualizar.',
      logoStoryTitle: 'La lógica del logotipo',
      logoStoryP1:
        'Ordenados trata de dinero, y el salario llega en euros. Por eso la marca parte de la letra O de Ordenados, moldeada con la estética de los futuros billetes de euro de la Unión Europea, con motivos de aves y líneas finas de seguridad (guilloché).',
      logoStoryNote:
        'Rediseñado como marca propia para ORDENADOS, concebido para ofrecer una legibilidad nítida en cualquier tamaño, desde el icono de la aplicación de Windows hasta el sitio web.',
      ctaTitle: '¿Listo para organizar tus nóminas?',
      ctaSubtitle:
        'Descarga el instalador oficial para Windows y mantén todo tu historial salarial seguro en tu ordenador.',
      privacyTitle: 'Política de Privacidad',
      privacyLead:
        'Tu privacidad es un principio fundamental del proyecto ORDENADOS. Esta página explica de forma directa cómo se tratan los datos en la aplicación de escritorio y en este sitio web.',
      privacyS1Title: '1. Sobre el proyecto ORDENADOS',
      privacyS1Body:
        'ORDENADOS es una aplicación de escritorio local para Windows diseñada para leer, organizar y resumir nóminas en formato PDF por año, permitiéndote consultar tu evolución salarial de forma sencilla y rápida en tu propio ordenador.',
      privacyS2Title: '2. Privacidad en la aplicación',
      privacyS2Body:
        'La aplicación funciona de forma 100 % local. Todos los archivos PDF, índices y metadatos permanecen exclusivamente en la bóveda local de tu ordenador.',
      privacyS2Li1:
        'Sin almacenamiento en la nube ni sincronización con servidores externos.',
      privacyS2Li2:
        'Sin creación de cuentas, inicios de sesión ni recopilación de datos personales.',
      privacyS2Li3:
        'Sin telemetría, estadísticas de uso ni envío de archivos a terceros.',
      privacyS3Title: '3. Privacidad en este sitio web',
      privacyS3P1:
        'Este sitio web es una página estática de presentación y demostración con datos ficticios. No utilizamos cookies de rastreo, publicidad ni herramientas de analítica.',
      privacyS3P2Before: 'Solo utilizamos el ',
      privacyS3P2After:
        ' de tu navegador para guardar tus preferencias de tema, idioma y plataforma de descarga, información que permanece únicamente en tu dispositivo.',
      privacyS3P3:
        'El formulario de contacto voluntario (en este sitio web y en la aplicación) utiliza Web3Forms únicamente cuando decides enviar un mensaje. Nunca se envían archivos ni datos de tu bóveda.',
      privacyS4Title: '4. Código abierto y verificación de integridad',
      privacyS4P1Before:
        'El código fuente del proyecto está disponible públicamente en ',
      privacyS4P1After: ' para auditoría y transparencia.',
      privacyS4P2Before:
        'Cada versión publica sumas de verificación SHA-256 (',
      privacyS4P2After:
        ') en GitHub Releases para que puedas verificar la integridad de las descargas o compilar directamente desde el código fuente público.',
      privacyBack: 'Volver a la página principal',
      contactTitle: 'Contacto',
      contactLead:
        '¿Tienes alguna pregunta, sugerencia o encontraste un problema? Envía un mensaje directo.',
      contactEmailLabel: 'Correo electrónico',
      contactEmailPlaceholder: 'nombre@ejemplo.com',
      contactMessageLabel: 'Mensaje',
      contactMessagePlaceholder: 'Escribe tu mensaje aquí...',
      contactSubmit: 'Enviar mensaje',
      contactSending: 'Enviando...',
      contactErrEmailRequired: 'Por favor, introduce tu correo electrónico.',
      contactErrEmailInvalid: 'Por favor, introduce un correo electrónico válido.',
      contactErrMessageRequired: 'Por favor, escribe un mensaje.',
      contactErrMessageMax: 'El mensaje puede tener como máximo 4000 caracteres.',
      contactErrOffline: 'Sin conexión a Internet. Comprueba tu conexión e inténtalo de nuevo.',
      contactErrTimeout: 'La solicitud ha tardado demasiado. Inténtalo de nuevo.',
      contactErrGeneric: 'No se pudo enviar el mensaje. Inténtalo de nuevo más tarde.',
      contactSuccessText: '¡Gracias! Tu mensaje se ha enviado correctamente.',
      contactBackHome: 'Volver a la página principal',
      notFoundTitle: 'Página no encontrada',
      notFoundLead: 'La página que buscas no existe o se ha movido.',
      notFoundBack: 'Volver al inicio'
    }
  },
  fr: {
    htmlLang: 'fr',
    featuresSlug: 'fonctionnalites',
    contactSlug: 'contact',
    privacySlug: 'politique-de-confidentialite',
    meta: {
      homeTitle: 'ORDENADOS',
      homeDescription:
        'Application de bureau locale pour Windows qui lit, organise et résume vos fiches de paie PDF. 100 % privée, sans cloud ni compte.',
      privacyTitle: 'ORDENADOS | Politique de Confidentialité',
      privacyDescription:
        "Politique de confidentialité de l'application de bureau ORDENADOS et de son site officiel. 100 % local, sans cloud, sans compte et sans suivi.",
      contactTitle: 'ORDENADOS | Contact',
      contactDescription:
        "Formulaire de contact volontaire pour vos questions, suggestions ou retours sur l'application de bureau ORDENADOS.",
      notFoundTitle: 'ORDENADOS | Page introuvable',
      notFoundDescription:
        'La page demandée est introuvable sur le site ORDENADOS.'
    },
    heroTitle: {
      prefix: 'Vos fiches de paie organisées avec ',
      suffix: ' sur votre PC.'
    },
    aria: {
      brandLink: 'ORDENADOS, retour en haut',
      headerNav: 'Navigation principale',
      heroVideo: "Vidéo de démonstration de l'application de bureau ORDENADOS",
      footerLinks: 'Liens de David Gomes',
      langToggle: 'Choisir la langue',
      langTitle: 'Langue'
    },
    themeLabels: {
      toLight: 'Passer en mode clair',
      toDark: 'Passer en mode sombre',
      titleLight: 'Mode clair',
      titleDark: 'Mode sombre'
    },
    strings: {
      skipLink: 'Aller au contenu',
      navDashboard: 'Dashboard',
      navFeatures: 'Fonctionnalités',
      navLogo: 'O?',
      downloadLabel: 'Télécharger',
      downloadComingSoon: 'Bientôt disponible',
      downloadChoosePlatform: 'Choisir la plateforme de téléchargement',
      downloadUnsignedTip:
        'Installateur Windows non signé (peut déclencher SmartScreen ou Smart App Control). Vérifiez les sommes SHA-256 ou compilez depuis le code source dans le README.',
      downloadUnsignedNoteBefore:
        'Installateur Windows non signé — peut déclencher SmartScreen. ',
      downloadUnsignedNoteLink: 'Vérifier SHA-256 ou compiler depuis la source',
      downloadUnsignedNoteAfter: '.',
      footerPrivacy: 'Politique de Confidentialité',
      footerContact: 'Contact',
      footerPortfolio: 'Portfolio',
      footerCreditPrefix: 'Réalisé par ',
      heroSubtitle:
        'Une application de bureau minimaliste pour Windows qui lit vos fiches de paie PDF, les classe par année et affiche votre évolution salariale, sans cloud ni compte.',
      heroVideoFallback:
        'Votre navigateur ne prend pas en charge la lecture vidéo HTML5.',
      demoTitle: 'Essayez le Tableau de bord',
      featuresTitle: 'Simple, privée et conçue pour durer',
      feature1Title: '100 % Locale et Privée',
      feature1Desc:
        'Toutes vos fiches de paie restent dans un coffre local sur votre ordinateur. Sans cloud, sans compte et sans partage de données.',
      feature2Title: 'Lecture automatique des PDF',
      feature2Desc:
        "Extraction locale de l'année, du mois, du montant brut et net directement depuis le texte de chaque fiche de paie.",
      feature3Title: 'Classement par année',
      feature3DescBefore:
        'Structure claire par année, sans sous-dossiers superflus, avec recherche instantanée via ',
      feature3DescAfter: '.',
      feature4Title: 'Légère et rapide',
      feature4Desc:
        'Electron optimisé, faible consommation de RAM et installateur Windows NSIS simple à installer et à mettre à jour.',
      logoStoryTitle: "L'histoire du logo",
      logoStoryP1:
        "Ordenados parle d'argent, et le salaire arrive en euros. La marque part donc de la lettre O d'Ordenados, façonnée selon l'esthétique des futurs billets en euros de l'Union européenne, avec des motifs d'oiseaux et de fines lignes de sécurité (guilloché).",
      logoStoryNote:
        "Repensé comme marque dédiée à ORDENADOS, conçu pour une lisibilité nette à toutes les tailles, de l'icône de l'application Windows au site web.",
      ctaTitle: 'Prêt à organiser vos fiches de paie ?',
      ctaSubtitle:
        "Téléchargez l'installateur officiel pour Windows et conservez tout votre historique en sécurité sur votre ordinateur.",
      privacyTitle: 'Politique de Confidentialité',
      privacyLead:
        "Votre vie privée est un principe fondamental du projet ORDENADOS. Cette page explique clairement comment les données sont traitées dans l'application de bureau et sur ce site.",
      privacyS1Title: '1. À propos du projet ORDENADOS',
      privacyS1Body:
        'ORDENADOS est une application de bureau locale pour Windows conçue pour lire, organiser et résumer les fiches de paie au format PDF par année, afin de suivre votre évolution salariale simplement et rapidement sur votre propre ordinateur.',
      privacyS2Title: "2. Confidentialité dans l'application",
      privacyS2Body:
        "L'application fonctionne de manière 100 % locale. Tous les fichiers PDF, index et métadonnées restent exclusivement dans le coffre local de votre ordinateur.",
      privacyS2Li1:
        'Aucun stockage dans le cloud ni synchronisation avec des serveurs externes.',
      privacyS2Li2:
        'Aucune création de compte, connexion ou collecte de données personnelles.',
      privacyS2Li3:
        "Aucune télémétrie, statistique d'utilisation ni envoi de fichiers à des tiers.",
      privacyS3Title: '3. Confidentialité sur ce site',
      privacyS3P1:
        "Ce site est une page statique de présentation et de démonstration utilisant des données fictives. Nous n'utilisons ni cookies de suivi, ni publicité, ni outils d'analyse.",
      privacyS3P2Before: 'Nous utilisons uniquement le ',
      privacyS3P2After:
        ' de votre navigateur pour enregistrer vos préférences de thème, de langue et de plateforme de téléchargement, qui restent uniquement sur votre appareil.',
      privacyS3P3:
        "Le formulaire de contact volontaire (sur ce site et dans l'application) utilise Web3Forms uniquement lorsque vous choisissez d'envoyer un message. Aucun fichier ni donnée de votre coffre n'est jamais envoyé.",
      privacyS4Title: "4. Open source et vérification d'intégrité",
      privacyS4P1Before:
        'Le code source du projet est disponible publiquement sur ',
      privacyS4P1After: ' pour audit et transparence.',
      privacyS4P2Before:
        'Chaque version publie des sommes de contrôle SHA-256 (',
      privacyS4P2After:
        ') sur GitHub Releases afin que vous puissiez vérifier l’intégrité des téléchargements ou compiler directement depuis le code source public.',
      privacyBack: "Retour à la page d'accueil",
      contactTitle: 'Contact',
      contactLead:
        'Vous avez une question, une suggestion ou repéré un problème ? Envoyez un message direct.',
      contactEmailLabel: 'E-mail',
      contactEmailPlaceholder: 'nom@exemple.fr',
      contactMessageLabel: 'Message',
      contactMessagePlaceholder: 'Écrivez votre message ici...',
      contactSubmit: 'Envoyer le message',
      contactSending: 'Envoi en cours...',
      contactErrEmailRequired: 'Veuillez saisir votre adresse e-mail.',
      contactErrEmailInvalid: 'Veuillez saisir une adresse e-mail valide.',
      contactErrMessageRequired: 'Veuillez saisir un message.',
      contactErrMessageMax: 'Le message ne peut pas dépasser 4000 caractères.',
      contactErrOffline: 'Aucune connexion Internet. Vérifiez votre connexion et réessayez.',
      contactErrTimeout: "La requête a expiré. Veuillez réessayer.",
      contactErrGeneric: "Impossible d'envoyer le message. Veuillez réessayer plus tard.",
      contactSuccessText: 'Merci ! Votre message a bien été envoyé.',
      contactBackHome: "Retour à la page d'accueil",
      notFoundTitle: 'Page introuvable',
      notFoundLead: 'La page que vous recherchez n’existe pas ou a été déplacée.',
      notFoundBack: 'Retour à l’accueil'
    }
  },
  pt: {
    htmlLang: 'pt-PT',
    featuresSlug: 'funcionalidades',
    contactSlug: 'contacto',
    privacySlug: 'politica-de-privacidade',
    meta: {
      homeTitle: 'ORDENADOS',
      homeDescription:
        'Aplicação desktop local para Windows que lê, organiza e resume os seus recibos de vencimento em PDF. 100% privada, sem nuvem nem contas.',
      privacyTitle: 'ORDENADOS | Política de Privacidade',
      privacyDescription:
        'Política de privacidade da aplicação desktop ORDENADOS e do seu website oficial. 100% local, sem nuvem, sem contas e sem rastreamento.',
      contactTitle: 'ORDENADOS | Contacto',
      contactDescription:
        'Formulário de contacto voluntário para dúvidas, sugestões ou feedback sobre a aplicação desktop ORDENADOS.',
      notFoundTitle: 'ORDENADOS | Página não encontrada',
      notFoundDescription:
        'A página pedida não foi encontrada no website do ORDENADOS.'
    },
    heroTitle: {
      prefix: 'Os seus ',
      suffix: ' organizados no seu PC.'
    },
    aria: {
      brandLink: 'ORDENADOS, voltar ao início',
      headerNav: 'Navegação principal',
      heroVideo: 'Vídeo de demonstração da aplicação desktop ORDENADOS',
      footerLinks: 'Links de David Gomes',
      langToggle: 'Selecionar idioma',
      langTitle: 'Idioma'
    },
    themeLabels: {
      toLight: 'Mudar para modo claro',
      toDark: 'Mudar para modo escuro',
      titleLight: 'Modo claro',
      titleDark: 'Modo escuro'
    },
    strings: {
      skipLink: 'Saltar para o conteúdo',
      navDashboard: 'Dashboard',
      navFeatures: 'Funcionalidades',
      navLogo: 'O?',
      downloadLabel: 'Descarregar',
      downloadComingSoon: 'Em breve',
      downloadChoosePlatform: 'Escolher plataforma de transferência',
      downloadUnsignedTip:
        'Instalador Windows sem assinatura digital (pode ativar o SmartScreen ou o Smart App Control). Verifique as somas SHA-256 ou compile a partir do código fonte no README.',
      downloadUnsignedNoteBefore:
        'Instalador Windows sem assinatura — pode ativar o SmartScreen. ',
      downloadUnsignedNoteLink: 'Verificar SHA-256 ou compilar do código',
      downloadUnsignedNoteAfter: '.',
      footerPrivacy: 'Política de Privacidade',
      footerContact: 'Contacto',
      footerPortfolio: 'Portfólio',
      footerCreditPrefix: 'Realizado por ',
      heroSubtitle:
        'Uma aplicação desktop minimalista para Windows que lê os seus recibos em PDF, organiza-os por ano e mostra a evolução salarial, sem nuvem nem contas.',
      heroVideoFallback: 'O seu browser não suporta reprodução de vídeo HTML5.',
      demoTitle: 'Experimente o Painel',
      featuresTitle: 'Simples, privada e pensada para durar',
      feature1Title: '100% Local e Privado',
      feature1Desc:
        'Todos os recibos ficam num cofre local no seu computador. Sem nuvem, sem contas e sem partilha de dados.',
      feature2Title: 'Leitura automática de PDFs',
      feature2Desc:
        'Extração local do ano, mês, valor bruto e líquido diretamente a partir do texto interno de cada recibo.',
      feature3Title: 'Organização por Ano',
      feature3DescBefore:
        'Estrutura limpa por ano, sem subpastas desnecessárias, com pesquisa instantânea através de ',
      feature3DescAfter: '.',
      feature4Title: 'Leve e rápida',
      feature4Desc:
        'Electron otimizado, baixo consumo de RAM e instalador Windows NSIS simples de instalar e atualizar.',
      logoStoryTitle: 'A lógica do logótipo',
      logoStoryP1:
        'Ordenados trata de dinheiro, e o ordenado chega em Euros. Por isso, a marca parte da letra O de Ordenados, moldada com a estética das futuras notas de Euro que vão circular na União Europeia, com motivos de aves e traços finos de segurança (guilloché).',
      logoStoryNote:
        'Redesenhado como marca própria para o ORDENADOS, concebido para uma legibilidade nítida em todos os tamanhos, desde o ícone da aplicação Windows até ao website.',
      ctaTitle: 'Pronto para organizar os seus recibos?',
      ctaSubtitle:
        'Descarregue o instalador oficial para Windows e mantenha todo o seu histórico seguro no computador.',
      privacyTitle: 'Política de Privacidade',
      privacyLead:
        'A sua privacidade é um princípio base do projeto ORDENADOS. Esta página explica de forma direta como os dados são tratados na aplicação desktop e neste website.',
      privacyS1Title: '1. Sobre o projeto ORDENADOS',
      privacyS1Body:
        'O ORDENADOS é uma aplicação desktop local para Windows concebida para ler, organizar e resumir recibos de vencimento em formato PDF por ano, permitindo consultar a evolução salarial de forma simples e rápida no seu próprio computador.',
      privacyS2Title: '2. Privacidade na aplicação',
      privacyS2Body:
        'A aplicação funciona de forma 100% local. Todos os ficheiros PDF, índices e metadados permanecem exclusivamente no cofre local do seu computador.',
      privacyS2Li1:
        'Sem armazenamento na nuvem nem sincronização com servidores externos.',
      privacyS2Li2:
        'Sem criação de contas, inícios de sessão ou recolha de dados pessoais.',
      privacyS2Li3:
        'Sem telemetria, estatísticas de utilização ou envio de ficheiros para terceiros.',
      privacyS3Title: '3. Privacidade neste website',
      privacyS3P1:
        'Este website é uma página estática de apresentação e demonstração com dados fictícios. Não utilizamos cookies de rastreamento, publicidade nem ferramentas de analytics.',
      privacyS3P2Before: 'Apenas recorremos ao ',
      privacyS3P2After:
        ' do seu browser para guardar as suas preferências de tema, idioma e plataforma de transferência, informação que permanece apenas no seu dispositivo.',
      privacyS3P3:
        'O formulário de contacto voluntário (neste website e na aplicação) utiliza o Web3Forms apenas quando escolhe enviar uma mensagem. Nunca são enviados ficheiros nem dados do cofre.',
      privacyS4Title: '4. Código aberto e verificação de integridade',
      privacyS4P1Before:
        'O código fonte do projeto está disponível publicamente no ',
      privacyS4P1After: ' para auditoria e transparência.',
      privacyS4P2Before:
        'Cada lançamento publica somas de verificação SHA-256 (',
      privacyS4P2After:
        ') nas GitHub Releases para que possa verificar a integridade dos ficheiros descarregados ou compilar diretamente a partir do código fonte público.',
      privacyBack: 'Voltar à página inicial',
      contactTitle: 'Contacto',
      contactLead:
        'Tem alguma dúvida, sugestão ou encontrou um problema? Envie uma mensagem direta.',
      contactEmailLabel: 'E-mail',
      contactEmailPlaceholder: 'nome@exemplo.pt',
      contactMessageLabel: 'Mensagem',
      contactMessagePlaceholder: 'Escreva a sua mensagem aqui...',
      contactSubmit: 'Enviar mensagem',
      contactSending: 'A enviar...',
      contactErrEmailRequired: 'Por favor, indique o seu endereço de e-mail.',
      contactErrEmailInvalid: 'Por favor, indique um endereço de e-mail válido.',
      contactErrMessageRequired: 'Por favor, escreva uma mensagem.',
      contactErrMessageMax: 'A mensagem pode ter no máximo 4000 caracteres.',
      contactErrOffline: 'Sem ligação à Internet. Verifique a sua ligação e tente novamente.',
      contactErrTimeout: 'O pedido expirou. Por favor, tente novamente.',
      contactErrGeneric: 'Não foi possível enviar a mensagem. Tente novamente mais tarde.',
      contactSuccessText: 'Obrigado! A sua mensagem foi enviada com sucesso.',
      contactBackHome: 'Voltar à página inicial',
      notFoundTitle: 'Página não encontrada',
      notFoundLead: 'A página que procuras não existe ou foi movida.',
      notFoundBack: 'Voltar à página inicial'
    }
  }
}

const FEATURE_SLUGS = new Set(Object.values(TRANSLATIONS).map((b) => b.featuresSlug))

export function isSiteLocale(value: string | null | undefined): value is SiteLocale {
  return value === 'de' || value === 'en' || value === 'es' || value === 'fr' || value === 'pt'
}

export function getStoredSiteLocale(): SiteLocale {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY)
    if (isSiteLocale(saved)) {
      return saved
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return DEFAULT_LOCALE
}

function saveSiteLocale(locale: SiteLocale): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, locale)
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function renderHeroTitle(el: HTMLElement, prefix: string, suffix: string): void {
  const word = document.createElement('span')
  word.className = 'hero-word-ordenados'

  const sr = document.createElement('span')
  sr.className = 'sr-only'
  sr.textContent = 'o'

  const img = document.createElement('img')
  img.src = './logo/logotipo.svg'
  img.alt = ''
  img.width = 48
  img.height = 48
  img.setAttribute('aria-hidden', 'true')
  img.className = 'hero-inline-logo'

  word.append(sr, img, document.createTextNode('rdenados'))
  el.replaceChildren(
    document.createTextNode(prefix),
    word,
    document.createTextNode(suffix)
  )
}

export function getSiteStrings(
  locale: SiteLocale = getStoredSiteLocale()
): Readonly<Record<I18nKey, string>> {
  return TRANSLATIONS[locale].strings
}

interface I18nDomCache {
  readonly featuresSection: HTMLElement | null
  readonly featuresLinks: NodeListOf<HTMLAnchorElement>
  readonly placeholderEls: NodeListOf<HTMLInputElement | HTMLTextAreaElement>
}

function applyLocaleDom(locale: SiteLocale, cache: I18nDomCache): void {
  const bundle = TRANSLATIONS[locale]
  const page = document.body.dataset.page
  const isHomePage = page === 'home'
  const isPrivacyPage = page === 'privacy'
  const isContactPage = page === 'contact'
  const isNotFoundPage = page === 'not-found'

  if (cache.featuresSection && cache.featuresSection.id !== bundle.featuresSlug) {
    cache.featuresSection.id = bundle.featuresSlug
  }

  const targetHref = isHomePage ? `#${bundle.featuresSlug}` : `./#${bundle.featuresSlug}`
  cache.featuresLinks.forEach((link) => {
    if (link.getAttribute('href') !== targetHref) {
      link.href = targetHref
    }
  })

  if (isHomePage && window.location.hash) {
    const currentHash = window.location.hash.slice(1)
    if (FEATURE_SLUGS.has(currentHash) && currentHash !== bundle.featuresSlug) {
      window.history.replaceState(null, '', `#${bundle.featuresSlug}`)
    }
  }

  document.querySelectorAll<HTMLAnchorElement>('a[data-i18n="footerPrivacy"]').forEach((link) => {
    link.href = `./${bundle.privacySlug}`
  })
  document.querySelectorAll<HTMLAnchorElement>('a[data-i18n="footerContact"]').forEach((link) => {
    link.href = `./${bundle.contactSlug}`
  })

  if (isPrivacyPage || isContactPage) {
    const expectedSlug = isPrivacyPage ? bundle.privacySlug : bundle.contactSlug
    const pathParts = window.location.pathname.split('/')
    const lastPart = (pathParts[pathParts.length - 1] ?? '').replace(/\.html$/i, '')
    if (lastPart && lastPart !== expectedSlug) {
      window.history.replaceState(
        null,
        '',
        `./${expectedSlug}${window.location.search}${window.location.hash}`
      )
    }
  }

  document.documentElement.lang = bundle.htmlLang
  document.title = isPrivacyPage
    ? bundle.meta.privacyTitle
    : isContactPage
      ? bundle.meta.contactTitle
      : isNotFoundPage
        ? bundle.meta.notFoundTitle
        : bundle.meta.homeTitle

  const descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
  if (descMeta) {
    descMeta.content = isPrivacyPage
      ? bundle.meta.privacyDescription
      : isContactPage
        ? bundle.meta.contactDescription
        : isNotFoundPage
          ? bundle.meta.notFoundDescription
          : bundle.meta.homeDescription
  }

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n as I18nKey | undefined
    if (key && key in bundle.strings) {
      el.textContent = bundle.strings[key]
    }
  })

  cache.placeholderEls.forEach((el) => {
    const key = el.dataset.i18nPlaceholder as I18nKey | undefined
    if (key && key in bundle.strings) {
      el.placeholder = bundle.strings[key]
    }
  })

  const heroTitleEl = document.querySelector<HTMLElement>('[data-i18n-hero-title]')
  if (heroTitleEl) {
    renderHeroTitle(heroTitleEl, bundle.heroTitle.prefix, bundle.heroTitle.suffix)
  }

  const brandLink = document.querySelector<HTMLElement>('.brand-link')
  if (brandLink) {
    brandLink.setAttribute('aria-label', bundle.aria.brandLink)
  }

  const headerNav = document.querySelector<HTMLElement>('.header-nav')
  if (headerNav) {
    headerNav.setAttribute('aria-label', bundle.aria.headerNav)
  }

  const heroVideo = document.querySelector<HTMLElement>('.hero-video')
  if (heroVideo) {
    heroVideo.setAttribute('aria-label', bundle.aria.heroVideo)
  }

  const footerLinks = document.querySelector<HTMLElement>('.footer-text-links')
  if (footerLinks) {
    footerLinks.setAttribute('aria-label', bundle.aria.footerLinks)
  }

  const langToggle = document.getElementById('page-lang-toggle')
  if (langToggle) {
    langToggle.setAttribute('aria-label', bundle.aria.langToggle)
    langToggle.setAttribute('title', bundle.aria.langTitle)
  }

  document.querySelectorAll<HTMLElement>('[data-lang-current]').forEach((el) => {
    el.textContent = locale.toUpperCase()
  })

  const activeFlagSvg = document.querySelector<SVGElement>(
    `[data-set-site-lang="${locale}"] .lang-flag-icon`
  )
  if (activeFlagSvg) {
    document.querySelectorAll<HTMLElement>('[data-lang-current-flag]').forEach((slot) => {
      slot.replaceChildren(activeFlagSvg.cloneNode(true))
    })
  }

  document.querySelectorAll<HTMLButtonElement>('[data-set-site-lang]').forEach((btn) => {
    const isCurrent = btn.dataset.setSiteLang === locale
    btn.setAttribute('aria-checked', String(isCurrent))
  })

  setThemeToggleLabels(bundle.themeLabels, 'page-theme-toggle')
}

function dispatchLocaleChange(locale: SiteLocale): void {
  window.dispatchEvent(
    new CustomEvent<{ locale: SiteLocale }>(SITE_LOCALE_EVENT, {
      detail: { locale }
    })
  )
}

export function initI18n(): void {
  const cache: I18nDomCache = {
    featuresSection: document.querySelector<HTMLElement>('[data-section="features"]'),
    featuresLinks: document.querySelectorAll<HTMLAnchorElement>('a[data-features-link]'),
    placeholderEls: document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      '[data-i18n-placeholder]'
    )
  }

  let currentLocale: SiteLocale = getStoredSiteLocale()
  applyLocaleDom(currentLocale, cache)

  if (
    document.body.dataset.page === 'home' &&
    window.location.hash === `#${TRANSLATIONS[currentLocale].featuresSlug}`
  ) {
    cache.featuresSection?.scrollIntoView({ behavior: 'auto' })
  }

  const toggle = document.getElementById('page-lang-toggle') as HTMLButtonElement | null
  const menu = document.getElementById('page-lang-menu') as HTMLElement | null

  if (toggle && menu) {
    const options = Array.from(
      menu.querySelectorAll<HTMLButtonElement>('[data-set-site-lang]')
    )

    const isOpen = (): boolean => !menu.hidden

    const closeMenu = (restoreFocus: boolean): void => {
      if (!isOpen()) return
      menu.hidden = true
      toggle.setAttribute('aria-expanded', 'false')
      if (restoreFocus) {
        toggle.focus({ preventScroll: true })
      }
    }

    const openMenu = (focusTarget: 'active' | 'first' | 'last'): void => {
      menu.hidden = false
      toggle.setAttribute('aria-expanded', 'true')
      if (options.length === 0) return

      if (focusTarget === 'first') {
        options[0]?.focus({ preventScroll: true })
      } else if (focusTarget === 'last') {
        options[options.length - 1]?.focus({ preventScroll: true })
      } else {
        const active =
          options.find((btn) => btn.dataset.setSiteLang === currentLocale) ?? options[0]
        active?.focus({ preventScroll: true })
      }
    }

    const selectLocale = (next: SiteLocale): void => {
      if (next === currentLocale) {
        closeMenu(true)
        return
      }
      currentLocale = next
      saveSiteLocale(next)
      applyLocaleDom(next, cache)
      dispatchLocaleChange(next)
      closeMenu(true)
    }

    toggle.addEventListener('click', (event: MouseEvent) => {
      event.stopPropagation()
      if (isOpen()) {
        closeMenu(false)
      } else {
        openMenu('active')
      }
    })

    toggle.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        openMenu('first')
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        openMenu('last')
      } else if (event.key === 'Escape' && isOpen()) {
        event.preventDefault()
        closeMenu(true)
      }
    })

    menu.addEventListener('keydown', (event: KeyboardEvent) => {
      if (options.length === 0) return
      const currentIndex = options.indexOf(
        document.activeElement as HTMLButtonElement
      )

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % options.length : 0
        options[nextIndex]?.focus({ preventScroll: true })
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        const prevIndex =
          currentIndex >= 0
            ? (currentIndex - 1 + options.length) % options.length
            : options.length - 1
        options[prevIndex]?.focus({ preventScroll: true })
      } else if (event.key === 'Home') {
        event.preventDefault()
        options[0]?.focus({ preventScroll: true })
      } else if (event.key === 'End') {
        event.preventDefault()
        options[options.length - 1]?.focus({ preventScroll: true })
      } else if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu(true)
      } else if (event.key === 'Tab') {
        closeMenu(false)
      }
    })

    options.forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.dataset.setSiteLang
        if (isSiteLocale(value)) {
          selectLocale(value)
        }
      })
    })

    document.addEventListener('click', (event: MouseEvent) => {
      if (!isOpen()) return
      const target = event.target as Node | null
      if (target && (toggle.contains(target) || menu.contains(target))) {
        return
      }
      closeMenu(false)
    })
  }

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== LANG_STORAGE_KEY) return
    if (!isSiteLocale(event.newValue)) return
    currentLocale = event.newValue
    applyLocaleDom(currentLocale, cache)
    dispatchLocaleChange(currentLocale)
  })
}
