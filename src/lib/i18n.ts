export type Locale = "en" | "he" | "fr";

export const LOCALES: Array<{ code: Locale; label: string; short: string; dir: "ltr" | "rtl" }> = [
  { code: "he", label: "עברית", short: "עב", dir: "rtl" },
  { code: "en", label: "English", short: "EN", dir: "ltr" },
  { code: "fr", label: "Français", short: "FR", dir: "ltr" },
];

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "he" || value === "fr";
}

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "he" ? "rtl" : "ltr";
}

export function getIntlLocale(locale: Locale): string {
  if (locale === "he") return "he-IL";
  if (locale === "fr") return "fr-FR";
  return "en-IL";
}

const en = {
  brandName: "FishGroup",
  brandTagline: "Aquarium Fish Group Buys",
  navBrowse: "Available Bags",
  navSeller: "Seller Portal",
  languageLabel: "Language",

  heroTitle: "Split bulk aquarium fish bags together",
  heroSubtitle:
    "Pick how many fish you want from any open breeder bag. Once the group fills the bag, copy the split summary and buy together.",
  statOpenBags: "Open bags",
  statFullBags: "Ready to buy",
  statFishAvailable: "Fish left to claim",

  searchLabel: "Search fish bags",
  searchPlaceholder: "Search by fish name or notes...",
  filterAll: "All Active",
  filterOpen: "Open for Orders",
  filterFull: "Full — Ready to Buy",
  refreshButton: "Refresh",
  lastUpdated: "Updated just now",

  emptyTitle: "No matching fish bags right now",
  emptySubtitle:
    "Check back soon when new breeder bags are posted, or clear your search filter.",
  clearFilters: "Show all bags",

  badgeOpen: "Open",
  badgeAlmostFull: "Almost Full",
  badgeFull: "Full — Ready to Buy!",
  badgeSold: "Sold",

  bagTotalFish: "Bag size",
  bagTotalPrice: "Total bag",
  bagPricePerFish: "Per fish",
  fishUnit: "fish",
  claimedProgress: "{ordered} / {total} claimed",
  remainingCount: "{remaining} left",
  bagFilledNotice: "100% filled — ready to purchase together!",
  minOrderHint: "Min {min} fish per order",

  ordersSectionTitle: "Group Orders ({count})",
  noOrdersYet: "No orders yet — be the first to claim fish from this bag!",
  colBuyer: "Buyer",
  colQty: "Qty",
  colShare: "Share",
  whatsappContact: "Message on WhatsApp",

  claimFishBtn: "Claim Fish",
  bagFullBtn: "Bag is Full",
  copyWhatsAppBtn: "Copy WhatsApp Summary",
  copiedBtn: "Copied!",

  // Claim modal
  claimModalTitle: "Claim fish from {title}",
  claimModalSubtitle: "{remaining} of {total} fish remaining • {unitPrice} / fish",
  fieldQuantity: "How many fish do you want?",
  quickPickAll: "Take all left ({remaining})",
  fieldYourName: "Your name",
  fieldYourNamePlaceholder: "e.g. Anna",
  fieldPhone: "Phone / WhatsApp",
  fieldPhonePlaceholder: "e.g. 054-1234567",
  fieldPhoneHelp: "Shared with the group so you can coordinate pickup & payment.",
  fieldNote: "Optional note",
  fieldNotePlaceholder: "e.g. Prefer females, or I can help pick up",
  estimatedShareLabel: "Your estimated share",
  estimatedShareDetail: "{qty} fish × {unitPrice}",
  submitClaimBtn: "Confirm Claim ({share})",
  submittingBtn: "Saving...",
  cancelBtn: "Cancel",
  closeBtn: "Close",
  claimSuccessToast: "Reserved {qty} fish ({share}) in {title}!",

  // Validation & API errors
  errNameRequired: "Please enter your name (at least 2 characters).",
  errPhoneRequired: "Please enter a valid phone or WhatsApp number.",
  errQtyInvalid: "Please enter a quantity between {min} and {max}.",
  errBagFull: "Someone just claimed the last fish — this bag is now full!",
  errBagSold: "This bag was just marked as sold.",
  errExceedsRemaining: "Only {remaining} fish left in this bag. Please adjust your quantity.",
  errBelowMin: "Minimum order for this bag is {min} fish.",
  errGeneric: "Something went wrong. Please try again.",

  // WhatsApp summary
  waHeader: "🐠 Fish Group Order: {title}",
  waStatusFull: "✅ BAG FULL — READY TO BUY!",
  waStatusOpen: "⏳ In progress: {ordered}/{total} claimed ({remaining} left)",
  waBagInfo: "📦 Bag: {total} fish • Total: {totalPrice} ({unitPrice}/fish)",
  waOrdersHeading: "👥 Who gets what:",
  waOrderLine: "• {name} ({phone}): {qty} fish — {share}",
  waOrderNote: "  ↳ Note: {note}",
  waTotalLine: "💰 Claimed total: {ordered}/{total} fish ({claimedPrice})",

  // Seller portal
  sellerTitle: "Seller Dashboard",
  sellerSubtitle:
    "Publish new bulk fish bags, track group orders in real time, and mark bags as sold once purchased.",
  sellerLoginTitle: "Seller Access",
  sellerLoginSubtitle: "Enter your seller password to publish bags and manage orders.",
  sellerPinLabel: "Seller password",
  sellerPinPlaceholder: "Enter seller password",
  sellerPinShow: "Show password",
  sellerPinHide: "Hide password",
  sellerPinHint: "Protected seller access for managing bags and marking orders as sold.",
  sellerLoginBtn: "Unlock Seller Dashboard",
  sellerInvalidPin: "Incorrect password. Please try again.",
  sellerLogoutBtn: "Lock / Sign Out",
  backToStoreBtn: "View Customer Page",

  sellerTabActive: "Active Bags ({count})",
  sellerTabFull: "Full & Ready ({count})",
  sellerTabSold: "Sold Archive ({count})",
  newBagBtn: "Publish New Bag",

  // Create/Edit bag modal
  createBagTitle: "Publish a New Fish Bag",
  editBagTitle: "Edit Fish Bag",
  fieldBagTitle: "Fish species / bag title",
  fieldBagTitlePlaceholder: "e.g. Red Velvet Swordtails",
  fieldTotalQty: "Total fish in bag",
  fieldTotalPrice: "Total bag price (ILS ₪)",
  fieldMinOrder: "Minimum fish per order",
  fieldDescription: "Notes (size, water params, pickup area)",
  fieldDescriptionPlaceholder: "e.g. 4–5 cm healthy home-bred fish, pickup in Tel Aviv...",
  fieldPhoto: "Bag photo (optional)",
  uploadPhotoBtn: "Upload photo",
  uploadingPhoto: "Uploading...",
  photoUrlOrLabel: "Or paste an image URL",
  photoUrlPlaceholder: "https://...",
  removePhotoBtn: "Remove photo",
  previewUnitPrice: "Calculated price per fish: {unitPrice}",
  saveBagBtn: "Save Bag",
  publishBagBtn: "Publish Bag",

  // Seller actions
  markSoldBtn: "Mark as Sold",
  reopenBagBtn: "Re-open Bag",
  editBagBtn: "Edit",
  deleteBagBtn: "Delete",
  removeOrderBtn: "Remove order",
  confirmMarkSoldTitle: "Mark this bag as sold?",
  confirmMarkSoldBody:
    "\"{title}\" will immediately disappear from the customer page and move to your Sold Archive. You can re-open it anytime if needed.",
  confirmDeleteBagTitle: "Delete this bag permanently?",
  confirmDeleteBagBody:
    "This will permanently delete \"{title}\" and all {count} orders inside it. This cannot be undone.",
  confirmRemoveOrderTitle: "Remove {name}'s order?",
  confirmRemoveOrderBody:
    "Remove {qty} fish ({share}) claimed by {name}? Those fish will become available for others to claim again.",
  confirmYesSold: "Yes, Mark as Sold",
  confirmYesDelete: "Yes, Delete",
  confirmYesRemove: "Yes, Remove Order",
  soldOn: "Sold on {date}",
  postedOn: "Posted {date}",
  bagMarkedSoldToast: "\"{title}\" marked as sold and hidden from customers.",
  bagReopenedToast: "\"{title}\" is visible to customers again.",
  bagCreatedToast: "\"{title}\" published!",
  bagUpdatedToast: "\"{title}\" updated.",
  bagDeletedToast: "\"{title}\" deleted.",
  orderRemovedToast: "Order removed.",

  // About footer
  aboutTitle: "About FishGroup",
  aboutCreditBefore: "Built by ",
  aboutAuthorName: "Michael Meirovich",
  aboutCreditAfter: " to make splitting bulk aquarium fish bags effortless.",
  aboutOpenSourceBefore: "FishGroup is ",
  aboutOpenSourceLinkText: "open source on GitHub",
  aboutOpenSourceAfter: " — everyone is invited to contribute!",
  aboutWebsiteLink: "michael.meirovich.pro",
  aboutGithubLink: "Contribute on GitHub",
};

export type TranslationKey = keyof typeof en;

const he: Record<TranslationKey, string> = {
  brandName: "FishGroup",
  brandTagline: "קניות קבוצתיות לדגי נוי",
  navBrowse: "שקיות זמינות",
  navSeller: "אזור מוכרת",
  languageLabel: "שפה",

  heroTitle: "מתחלקים ביחד בשקיות דגי נוי בסיטונאות",
  heroSubtitle:
    "בחרו כמה דגים תרצו מכל שקית פתוחה. ברגע שהשקית מתמלאת, מעתיקים את הסיכום לוואטסאפ ורוכשים ביחד.",
  statOpenBags: "שקיות פתוחות",
  statFullBags: "מוכנות לרכישה",
  statFishAvailable: "דגים פנויים לשריון",

  searchLabel: "חיפוש שקיות דגים",
  searchPlaceholder: "חיפוש לפי שם הדג או הערות...",
  filterAll: "הכל פעיל",
  filterOpen: "פתוחות להזמנה",
  filterFull: "מלאות — מוכנות לרכישה",
  refreshButton: "רענון",
  lastUpdated: "עודכן הרגע",

  emptyTitle: "אין כרגע שקיות תואמות",
  emptySubtitle:
    "חזרו בקרוב כשיתווספו שקיות חדשות, או נקו את הסינון.",
  clearFilters: "הצג את כל השקיות",

  badgeOpen: "פתוחה",
  badgeAlmostFull: "כמעט מלאה",
  badgeFull: "מלאה — מוכנה לרכישה!",
  badgeSold: "נמכרה",

  bagTotalFish: "גודל השקית",
  bagTotalPrice: "מחיר השקית",
  bagPricePerFish: "לדג",
  fishUnit: "דגים",
  claimedProgress: "{ordered} / {total} שוריינו",
  remainingCount: "נותרו {remaining}",
  bagFilledNotice: "השקית מלאה 100% — מוכנה לרכישה משותפת!",
  minOrderHint: "מינימום {min} דגים להזמנה",

  ordersSectionTitle: "הזמנות בקבוצה ({count})",
  noOrdersYet: "עדיין אין הזמנות — היו הראשונים לשריין דגים מהשקית!",
  colBuyer: "שם",
  colQty: "כמות",
  colShare: "חלק לתשלום",
  whatsappContact: "שליחת הודעה בוואטסאפ",

  claimFishBtn: "שריין דגים",
  bagFullBtn: "השקית מלאה",
  copyWhatsAppBtn: "העתק סיכום לוואטסאפ",
  copiedBtn: "הועתק!",

  claimModalTitle: "שריון דגים מתוך {title}",
  claimModalSubtitle: "נותרו {remaining} מתוך {total} דגים • {unitPrice} לדג",
  fieldQuantity: "כמה דגים תרצו לשריין?",
  quickPickAll: "קח את כל הנותרים ({remaining})",
  fieldYourName: "השם שלך",
  fieldYourNamePlaceholder: "לדוגמה: אנה",
  fieldPhone: "טלפון / וואטסאפ",
  fieldPhonePlaceholder: "לדוגמה: 054-1234567",
  fieldPhoneHelp: "מוצג לחברי הקבוצה לצורך תיאום איסוף ותשלום.",
  fieldNote: "הערה (אופציונלי)",
  fieldNotePlaceholder: "לדוגמה: עדיפות לנקבות, או יכול/ה לעזור באיסוף",
  estimatedShareLabel: "החלק המשוער שלך",
  estimatedShareDetail: "{qty} דגים × {unitPrice}",
  submitClaimBtn: "אישור שריון ({share})",
  submittingBtn: "שומר...",
  cancelBtn: "ביטול",
  closeBtn: "סגירה",
  claimSuccessToast: "שוריינו {qty} דגים ({share}) ב-{title}!",

  errNameRequired: "יש להזין שם (לפחות 2 תווים).",
  errPhoneRequired: "יש להזין מספר טלפון או וואטסאפ תקין.",
  errQtyInvalid: "יש לבחור כמות בין {min} ל-{max}.",
  errBagFull: "מישהו בדיוק שריין את הדגים האחרונים — השקית מלאה!",
  errBagSold: "השקית הזו כבר סומנה כנמכרה.",
  errExceedsRemaining: "נותרו רק {remaining} דגים בשקית. יש לעדכן את הכמות.",
  errBelowMin: "מינימום ההזמנה לשקית זו הוא {min} דגים.",
  errGeneric: "אירעה שגיאה. נסו שוב.",

  waHeader: "🐠 הזמנה קבוצתית: {title}",
  waStatusFull: "✅ השקית מלאה — מוכנה לרכישה!",
  waStatusOpen: "⏳ בתהליך: {ordered}/{total} שוריינו (נותרו {remaining})",
  waBagInfo: "📦 שקית: {total} דגים • סה״כ: {totalPrice} ({unitPrice} לדג)",
  waOrdersHeading: "👥 חלוקת ההזמנות:",
  waOrderLine: "• {name} ({phone}): {qty} דגים — {share}",
  waOrderNote: "  ↳ הערה: {note}",
  waTotalLine: "💰 סה״כ שוריין: {ordered}/{total} דגים ({claimedPrice})",

  sellerTitle: "ניהול שקיות — אזור מוכרת",
  sellerSubtitle:
    "פרסמי שקיות דגים חדשות, עקבי אחר ההזמנות בזמן אמת, וסמני שקיות כנמכרו כדי להסיר אותן מעמוד הלקוחות.",
  sellerLoginTitle: "כניסת מוכרת",
  sellerLoginSubtitle: "הזיני את סיסמת המוכרת כדי לפרסם שקיות ולנהל הזמנות.",
  sellerPinLabel: "סיסמת מוכרת",
  sellerPinPlaceholder: "הזיני סיסמה",
  sellerPinShow: "הצג סיסמה",
  sellerPinHide: "הסתר סיסמה",
  sellerPinHint: "גישה מאובטחת למוכרת לפרסום שקיות, מעקב הזמנות וסימון כנמכרו.",
  sellerLoginBtn: "כניסה לניהול",
  sellerInvalidPin: "סיסמה שגויה. נסי שוב.",
  sellerLogoutBtn: "התנתקות",
  backToStoreBtn: "צפייה בעמוד הלקוחות",

  sellerTabActive: "שקיות פעילות ({count})",
  sellerTabFull: "מלאות ומוכנות ({count})",
  sellerTabSold: "ארכיון נמכרו ({count})",
  newBagBtn: "פרסום שקית חדשה",

  createBagTitle: "פרסום שקית דגים חדשה",
  editBagTitle: "עריכת שקית דגים",
  fieldBagTitle: "סוג הדג / כותרת השקית",
  fieldBagTitlePlaceholder: "לדוגמה: סייפנים אדומים (Swordtails)",
  fieldTotalQty: "כמות דגים כוללת בשקית",
  fieldTotalPrice: "מחיר כולל לשקית (₪)",
  fieldMinOrder: "מינימום דגים להזמנה",
  fieldDescription: "הערות (גודל, תנאי מים, אזור איסוף)",
  fieldDescriptionPlaceholder: "לדוגמה: דגים בריאים 4–5 ס״מ, איסוף מתל אביב...",
  fieldPhoto: "תמונה של השקית (אופציונלי)",
  uploadPhotoBtn: "העלאת תמונה",
  uploadingPhoto: "מעלה...",
  photoUrlOrLabel: "או הדביקי קישור לתמונה",
  photoUrlPlaceholder: "https://...",
  removePhotoBtn: "הסר תמונה",
  previewUnitPrice: "מחיר מחושב לדג: {unitPrice}",
  saveBagBtn: "שמירת שינויים",
  publishBagBtn: "פרסום שקית",

  markSoldBtn: "סמן כנמכרה",
  reopenBagBtn: "החזר לזמינות",
  editBagBtn: "עריכה",
  deleteBagBtn: "מחיקה",
  removeOrderBtn: "הסר הזמנה",
  confirmMarkSoldTitle: "לסמן את השקית כנמכרה?",
  confirmMarkSoldBody:
    "״{title}״ תיעלם מיד מעמוד הלקוחות ותעבור לארכיון השקיות שנמכרו. ניתן להחזיר אותה לזמינות בכל עת.",
  confirmDeleteBagTitle: "למחוק את השקית לצמיתות?",
  confirmDeleteBagBody:
    "פעולה זו תמחק לצמיתות את ״{title}״ ואת כל {count} ההזמנות שבה. לא ניתן לבטל פעולה זו.",
  confirmRemoveOrderTitle: "להסיר את ההזמנה של {name}?",
  confirmRemoveOrderBody:
    "להסיר {qty} דגים ({share}) ששוריינו ע״י {name}? הדגים יחזרו להיות זמינים לשריון.",
  confirmYesSold: "כן, סמן כנמכרה",
  confirmYesDelete: "כן, מחק",
  confirmYesRemove: "כן, הסר הזמנה",
  soldOn: "נמכרה ב-{date}",
  postedOn: "פורסמה ב-{date}",
  bagMarkedSoldToast: "״{title}״ סומנה כנמכרה והוסרה מעמוד הלקוחות.",
  bagReopenedToast: "״{title}״ הוחזרה לעמוד הלקוחות.",
  bagCreatedToast: "״{title}״ פורסמה בהצלחה!",
  bagUpdatedToast: "״{title}״ עודכנה.",
  bagDeletedToast: "״{title}״ נמחקה.",
  orderRemovedToast: "ההזמנה הוסרה.",

  // About footer
  aboutTitle: "אודות FishGroup",
  aboutCreditBefore: "נבנה ע״י ",
  aboutAuthorName: "מיכאל מאירוביץ",
  aboutCreditAfter: " כדי להפוך קניות קבוצתיות של דגי נוי לפשוטות והוגנות.",
  aboutOpenSourceBefore: "הפרויקט ",
  aboutOpenSourceLinkText: "בקוד פתוח ב-GitHub",
  aboutOpenSourceAfter: " — כולם מוזמנים לתרום ולהשתתף!",
  aboutWebsiteLink: "michael.meirovich.pro",
  aboutGithubLink: "תרמו ב-GitHub",
};

const fr: Record<TranslationKey, string> = {
  brandName: "FishGroup",
  brandTagline: "Achats groupés de poissons d'aquarium",
  navBrowse: "Sacs disponibles",
  navSeller: "Espace vendeuse",
  languageLabel: "Langue",

  heroTitle: "Partagez des lots de poissons d'aquarium en groupe",
  heroSubtitle:
    "Réservez le nombre de poissons souhaité dans n'importe quel sac ouvert. Dès que le sac est complet, copiez le résumé et achetez ensemble.",
  statOpenBags: "Sacs ouverts",
  statFullBags: "Prêts à acheter",
  statFishAvailable: "Poissons disponibles",

  searchLabel: "Rechercher des sacs",
  searchPlaceholder: "Rechercher par espèce ou notes...",
  filterAll: "Tous les actifs",
  filterOpen: "Ouverts",
  filterFull: "Complets — Prêts",
  refreshButton: "Actualiser",
  lastUpdated: "Mis à jour à l'instant",

  emptyTitle: "Aucun sac correspondant pour le moment",
  emptySubtitle:
    "Revenez bientôt pour de nouveaux sacs, ou réinitialisez vos filtres.",
  clearFilters: "Afficher tous les sacs",

  badgeOpen: "Ouvert",
  badgeAlmostFull: "Presque complet",
  badgeFull: "Complet — Prêt à acheter !",
  badgeSold: "Vendu",

  bagTotalFish: "Taille du sac",
  bagTotalPrice: "Prix total",
  bagPricePerFish: "Par poisson",
  fishUnit: "poissons",
  claimedProgress: "{ordered} / {total} réservés",
  remainingCount: "{remaining} restants",
  bagFilledNotice: "Complet à 100 % — prêt pour l'achat groupé !",
  minOrderHint: "Min. {min} poissons par commande",

  ordersSectionTitle: "Commandes du groupe ({count})",
  noOrdersYet: "Aucune commande pour l'instant — soyez le premier à réserver !",
  colBuyer: "Participant",
  colQty: "Qté",
  colShare: "Part",
  whatsappContact: "Contacter sur WhatsApp",

  claimFishBtn: "Réserver des poissons",
  bagFullBtn: "Sac complet",
  copyWhatsAppBtn: "Copier le résumé WhatsApp",
  copiedBtn: "Copié !",

  claimModalTitle: "Réserver dans {title}",
  claimModalSubtitle: "{remaining} sur {total} poissons restants • {unitPrice} / poisson",
  fieldQuantity: "Combien de poissons souhaitez-vous ?",
  quickPickAll: "Prendre tout le reste ({remaining})",
  fieldYourName: "Votre nom",
  fieldYourNamePlaceholder: "ex. Anna",
  fieldPhone: "Téléphone / WhatsApp",
  fieldPhonePlaceholder: "ex. 054-1234567",
  fieldPhoneHelp: "Partagé avec le groupe pour organiser le retrait et le paiement.",
  fieldNote: "Note optionnelle",
  fieldNotePlaceholder: "ex. Préférence femelles, ou je peux passer récupérer",
  estimatedShareLabel: "Votre part estimée",
  estimatedShareDetail: "{qty} poissons × {unitPrice}",
  submitClaimBtn: "Confirmer ({share})",
  submittingBtn: "Enregistrement...",
  cancelBtn: "Annuler",
  closeBtn: "Fermer",
  claimSuccessToast: "{qty} poissons ({share}) réservés dans {title} !",

  errNameRequired: "Veuillez saisir votre nom (au moins 2 caractères).",
  errPhoneRequired: "Veuillez saisir un numéro de téléphone ou WhatsApp valide.",
  errQtyInvalid: "Veuillez saisir une quantité entre {min} et {max}.",
  errBagFull: "Les derniers poissons viennent d'être pris — ce sac est complet !",
  errBagSold: "Ce sac vient d'être marqué comme vendu.",
  errExceedsRemaining: "Il ne reste que {remaining} poissons dans ce sac.",
  errBelowMin: "La commande minimale pour ce sac est de {min} poissons.",
  errGeneric: "Une erreur est survenue. Veuillez réessayer.",

  waHeader: "🐠 Commande groupée : {title}",
  waStatusFull: "✅ SAC COMPLET — PRÊT À ACHETER !",
  waStatusOpen: "⏳ En cours : {ordered}/{total} réservés ({remaining} restants)",
  waBagInfo: "📦 Sac : {total} poissons • Total : {totalPrice} ({unitPrice}/poisson)",
  waOrdersHeading: "👥 Répartition :",
  waOrderLine: "• {name} ({phone}) : {qty} poissons — {share}",
  waOrderNote: "  ↳ Note : {note}",
  waTotalLine: "💰 Total réservé : {ordered}/{total} poissons ({claimedPrice})",

  sellerTitle: "Tableau de bord vendeuse",
  sellerSubtitle:
    "Publiez de nouveaux sacs en gros, suivez les commandes en direct et marquez les sacs vendus.",
  sellerLoginTitle: "Accès vendeuse",
  sellerLoginSubtitle: "Entrez votre mot de passe vendeuse pour gérer les sacs et les commandes.",
  sellerPinLabel: "Mot de passe vendeuse",
  sellerPinPlaceholder: "Entrez le mot de passe",
  sellerPinShow: "Afficher le mot de passe",
  sellerPinHide: "Masquer le mot de passe",
  sellerPinHint: "Accès réservé à la vendeuse pour publier des sacs et les marquer comme vendus.",
  sellerLoginBtn: "Ouvrir le tableau de bord",
  sellerInvalidPin: "Mot de passe incorrect. Veuillez réessayer.",
  sellerLogoutBtn: "Verrouiller / Déconnexion",
  backToStoreBtn: "Voir la page clients",

  sellerTabActive: "Sacs actifs ({count})",
  sellerTabFull: "Complets & prêts ({count})",
  sellerTabSold: "Archives vendus ({count})",
  newBagBtn: "Publier un nouveau sac",

  createBagTitle: "Publier un nouveau sac de poissons",
  editBagTitle: "Modifier le sac",
  fieldBagTitle: "Espèce / titre du sac",
  fieldBagTitlePlaceholder: "ex. Porte-épées rouge velours",
  fieldTotalQty: "Nombre total de poissons dans le sac",
  fieldTotalPrice: "Prix total du sac (ILS ₪)",
  fieldMinOrder: "Quantité minimale par commande",
  fieldDescription: "Notes (taille, paramètres d'eau, lieu de retrait)",
  fieldDescriptionPlaceholder: "ex. 4–5 cm en pleine forme, retrait à Tel Aviv...",
  fieldPhoto: "Photo du sac (optionnel)",
  uploadPhotoBtn: "Importer une photo",
  uploadingPhoto: "Importation...",
  photoUrlOrLabel: "Ou collez l'URL d'une image",
  photoUrlPlaceholder: "https://...",
  removePhotoBtn: "Retirer la photo",
  previewUnitPrice: "Prix calculé par poisson : {unitPrice}",
  saveBagBtn: "Enregistrer",
  publishBagBtn: "Publier le sac",

  markSoldBtn: "Marquer comme vendu",
  reopenBagBtn: "Rouvrir le sac",
  editBagBtn: "Modifier",
  deleteBagBtn: "Supprimer",
  removeOrderBtn: "Retirer la commande",
  confirmMarkSoldTitle: "Marquer ce sac comme vendu ?",
  confirmMarkSoldBody:
    "« {title} » disparaîtra immédiatement de la page clients et passera dans vos archives vendues. Vous pourrez le rouvrir si besoin.",
  confirmDeleteBagTitle: "Supprimer définitivement ce sac ?",
  confirmDeleteBagBody:
    "Cela supprimera définitivement « {title} » et ses {count} commande(s). Action irréversible.",
  confirmRemoveOrderTitle: "Retirer la commande de {name} ?",
  confirmRemoveOrderBody:
    "Retirer {qty} poissons ({share}) réservés par {name} ? Ils redeviendront disponibles pour le groupe.",
  confirmYesSold: "Oui, marquer vendu",
  confirmYesDelete: "Oui, supprimer",
  confirmYesRemove: "Oui, retirer",
  soldOn: "Vendu le {date}",
  postedOn: "Publié le {date}",
  bagMarkedSoldToast: "« {title} » marqué comme vendu et retiré de la page clients.",
  bagReopenedToast: "« {title} » est à nouveau visible pour les clients.",
  bagCreatedToast: "« {title} » publié !",
  bagUpdatedToast: "« {title} » mis à jour.",
  bagDeletedToast: "« {title} » supprimé.",
  orderRemovedToast: "Commande retirée.",

  // About footer
  aboutTitle: "À propos de FishGroup",
  aboutCreditBefore: "Créé par ",
  aboutAuthorName: "Michael Meirovich",
  aboutCreditAfter: " pour faciliter les achats groupés de poissons d'aquarium.",
  aboutOpenSourceBefore: "FishGroup est ",
  aboutOpenSourceLinkText: "open source sur GitHub",
  aboutOpenSourceAfter: " — tout le monde est invité à contribuer !",
  aboutWebsiteLink: "michael.meirovich.pro",
  aboutGithubLink: "Contribuer sur GitHub",
};

const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = { en, he, fr };

export function translate(
  locale: Locale,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const template = DICTIONARIES[locale]?.[key] ?? DICTIONARIES.en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_match, name) =>
    vars[name] !== undefined ? String(vars[name]) : `{${name}}`
  );
}
