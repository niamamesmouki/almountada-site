'use strict';
// Libellés d’interface (boutons, formulaires, messages). Les contenus éditoriaux sont, eux, modifiables dans le back-office.
const UI = {
  fr: {
    skip: 'Aller au contenu',
    menu: 'Menu', close: 'Fermer', cycles: 'Nos cycles', langName: 'Français', otherLang: 'العربية',
    readMore: 'Lire la suite', allPosts: 'Toutes les actualités', backToBlog: 'Retour aux actualités', backToAgenda: 'Retour à l’agenda',
    noPosts: 'Les premières actualités seront publiées ici très bientôt.', noEvents: 'Aucun événement à venir pour le moment.',
    upcoming: 'À venir', past: 'Événements passés', date: 'Date', time: 'Heure', place: 'Lieu', publishedOn: 'Publié le',
    filterAll: 'Tous', category: 'Catégorie', page: 'Page', prev: 'Précédent', next: 'Suivant',
    address: 'Adresse', phone: 'Téléphone', email: 'E-mail', directions: 'Itinéraire', viewMap: 'Voir sur Google Maps',
    footerSchool: 'L’école', footerCycles: 'Nos cycles', footerInfo: 'Infos pratiques', rights: 'Tous droits réservés.', followUs: 'Suivez-nous',
    formName: 'Nom complet du parent', formEmail: 'Adresse e-mail', formPhone: 'Téléphone', formAge: 'Âge de l’enfant', formLevel: 'Niveau souhaité',
    formMessage: 'Message (facultatif)', formChoose: 'Choisir un niveau', formYears: 'ans', formRequired: 'Champ obligatoire',
    errName: 'Merci d’indiquer votre nom complet.', errEmail: 'Merci d’indiquer une adresse e-mail valide.', errPhone: 'Merci d’indiquer un numéro de téléphone valide.',
    errAge: 'Merci d’indiquer un âge entre 2 et 20 ans.', errLevel: 'Merci de choisir un niveau.', errConsent: 'Merci d’accepter le traitement de vos données.',
    errGeneric: 'Une erreur est survenue. Merci de réessayer.', formErrors: 'Merci de corriger les champs indiqués.',
    notFound: 'Page introuvable', notFoundText: 'La page que vous cherchez n’existe pas ou a été déplacée.', backHome: 'Retour à l’accueil',
    share: 'Partager', minutes: 'min',
  },
  ar: {
    skip: 'الانتقال إلى المحتوى',
    menu: 'القائمة', close: 'إغلاق', cycles: 'أسلاكنا', langName: 'العربية', otherLang: 'Français',
    readMore: 'اقرأ المزيد', allPosts: 'كل المستجدّات', backToBlog: 'العودة إلى المستجدّات', backToAgenda: 'العودة إلى الأجندة',
    noPosts: 'ستُنشر أولى المستجدّات هنا قريبًا.', noEvents: 'لا توجد فعاليات قادمة حاليًا.',
    upcoming: 'القادمة', past: 'فعاليات سابقة', date: 'التاريخ', time: 'الساعة', place: 'المكان', publishedOn: 'نُشر في',
    filterAll: 'الكل', category: 'الفئة', page: 'صفحة', prev: 'السابق', next: 'التالي',
    address: 'العنوان', phone: 'الهاتف', email: 'البريد الإلكتروني', directions: 'الاتجاهات', viewMap: 'عرض على خرائط Google',
    footerSchool: 'المدرسة', footerCycles: 'أسلاكنا', footerInfo: 'معلومات عملية', rights: 'جميع الحقوق محفوظة.', followUs: 'تابعونا',
    formName: 'الاسم الكامل لوليّ الأمر', formEmail: 'البريد الإلكتروني', formPhone: 'الهاتف', formAge: 'عمر الطفل', formLevel: 'المستوى المطلوب',
    formMessage: 'رسالة (اختياري)', formChoose: 'اختاروا مستوى', formYears: 'سنوات', formRequired: 'حقل إلزامي',
    errName: 'المرجو إدخال الاسم الكامل.', errEmail: 'المرجو إدخال بريد إلكتروني صحيح.', errPhone: 'المرجو إدخال رقم هاتف صحيح.',
    errAge: 'المرجو إدخال عمر بين 2 و20 سنة.', errLevel: 'المرجو اختيار مستوى.', errConsent: 'المرجو الموافقة على معالجة معطياتكم.',
    errGeneric: 'حدث خطأ. المرجو إعادة المحاولة.', formErrors: 'المرجو تصحيح الحقول المشار إليها.',
    notFound: 'الصفحة غير موجودة', notFoundText: 'الصفحة التي تبحثون عنها غير موجودة أو تمّ نقلها.', backHome: 'العودة إلى الرئيسية',
    share: 'مشاركة', minutes: 'دقيقة',
  },
};

const LOCALE = { fr: 'fr-FR', ar: 'ar-MA' };

function fmtDate(iso, lang, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!iso) return '';
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALE[lang], { ...opts, numberingSystem: 'latn' }).format(d);
}

module.exports = { UI, fmtDate };
