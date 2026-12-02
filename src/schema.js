'use strict';
/*
 * Modèle de contenu du site : chaque page est composée de sections, chaque section de champs.
 * Le back-office génère automatiquement ses formulaires à partir de ce fichier.
 * Les textes par défaut reprennent la plateforme de marque d'Al Mountada (aucun chiffre ni résultat inventé).
 *
 * Types de champs : text, textarea, richtext, image, video, link, number, select, list (répéteur).
 * Les champs texte sont bilingues : { fr, ar }.
 */

const t = (fr, ar) => ({ fr, ar });
const F = {
  text: (key, label, def) => ({ key, type: 'text', label, default: def || t('', '') }),
  textarea: (key, label, def) => ({ key, type: 'textarea', label, default: def || t('', '') }),
  richtext: (key, label, def) => ({ key, type: 'richtext', label, default: def || t('', '') }),
  image: (key, label, src, alt) => ({ key, type: 'image', label, default: { src: src || '', alt: alt || t('', '') } }),
  video: (key, label) => ({ key, type: 'video', label, default: { url: '' } }),
  link: (key, label, def) => ({ key, type: 'link', label, default: def || '' }),
  number: (key, label, def) => ({ key, type: 'number', label, default: def }),
  select: (key, label, options, def) => ({ key, type: 'select', label, options, default: def }),
  list: (key, label, fields, def) => ({ key, type: 'list', label, fields, default: def || [] }),
};

const SITE_OPTIONS = [
  { value: '0', label: 'Maternelle & Primaire (Hay Errahma)' },
  { value: '1', label: 'Collège (Lotissement Ennour, n° 73)' },
  { value: '2', label: 'Lycée (Lotissement Ennour, n° 68)' },
];

// Bloc libre, disponible en fin de chaque page : permet d'ajouter des sections sans développeur.
const EXTRA = {
  key: 'extra', label: 'Sections supplémentaires (libres)', visible: true,
  fields: [
    F.list('blocks', 'Blocs', [
      F.text('title', 'Titre'),
      F.richtext('body', 'Texte'),
      F.image('image', 'Image'),
      F.video('video', 'Vidéo (YouTube ou fichier)'),
      F.text('button_label', 'Texte du bouton'),
      F.link('button_link', 'Lien du bouton'),
      F.select('style', 'Fond', [
        { value: 'cream', label: 'Crème' }, { value: 'sky', label: 'Bleu ciel' },
        { value: 'navy', label: 'Bleu nuit' }, { value: 'yellow', label: 'Jaune' },
      ], 'cream'),
    ]),
  ],
};

const seo = (title, description) => ({ title, description });

const PAGES = [
  // ───────────────────────── ACCUEIL ─────────────────────────
  {
    key: 'home', path: '', label: 'Accueil',
    menu: t('Accueil', 'الرئيسية'),
    seo: seo(
      t('Groupe Scolaire Al Mountada | École privée à Casablanca, de la maternelle au bac', 'مجموعة مدارس المنتدى | مؤسسة تعليمية خاصة بالدار البيضاء'),
      t('Depuis 2004, Al Mountada accompagne les élèves de la maternelle au baccalauréat à Casablanca : excellence académique, valeurs et épanouissement.', 'منذ 2004، ترافق مدارس المنتدى التلاميذ من التعليم الأولي إلى البكالوريا بالدار البيضاء: تميّز أكاديمي، قيم، وتفتّح.')
    ),
    sections: [
      {
        key: 'hero', label: 'Bandeau principal', fields: [
          F.text('badge', 'Badge', t('Maternelle · Primaire · Collège · Lycée', 'أولي · ابتدائي · إعدادي · ثانوي')),
          F.text('title', 'Titre', t('Une école de vie, d’excellence et de valeurs', 'مدرسةٌ للحياة والتميّز والقيم')),
          F.text('highlight', 'Mot mis en valeur dans le titre (optionnel)', t('vie', 'للحياة')),
          F.textarea('subtitle', 'Sous-titre', t(
            'Depuis 2004, le Groupe Scolaire Al Mountada accompagne les élèves de la maternelle au baccalauréat, pour réussir leurs examens et, surtout, réussir leur vie.',
            'منذ 2004، ترافق مجموعة مدارس المنتدى التلاميذ من التعليم الأولي إلى البكالوريا، لينجحوا في امتحاناتهم، والأهمّ أن ينجحوا في حياتهم.')),
          F.text('btn1_label', 'Bouton 1 : texte', t('Pré-inscription', 'التسجيل القبلي')),
          F.link('btn1_link', 'Bouton 1 : lien', '/pre-inscription'),
          F.text('btn2_label', 'Bouton 2 : texte', t('Découvrir l’école', 'اكتشفوا المدرسة')),
          F.link('btn2_link', 'Bouton 2 : lien', '/a-propos'),
          F.image('image1', 'Image 1 (arche gauche)', '/img/default/primaire.jpg', t('Établissement maternelle et primaire', 'مؤسسة التعليم الأولي والابتدائي')),
          F.image('image2', 'Image 2 (arche centrale)', '/img/default/college.jpg', t('Établissement collège', 'مؤسسة التعليم الإعدادي')),
          F.image('image3', 'Image 3 (arche droite)', '/img/default/lycee.jpg', t('Établissement lycée', 'مؤسسة التعليم الثانوي')),
        ],
      },
      {
        key: 'conviction', label: 'Conviction', fields: [
          F.textarea('quote', 'Citation', t('On n’apprend pas seulement pour réussir à l’école. On apprend pour réussir dans la vie.', 'لا نتعلّم لننجح في المدرسة فحسب، بل نتعلّم لننجح في الحياة.')),
          F.text('caption', 'Légende', t('Notre conviction pédagogique', 'قناعتنا التربوية')),
        ],
      },
      {
        key: 'events', label: 'Prochains événements (agenda)', fields: [
          F.text('kicker', 'Surtitre', t('Agenda', 'الأجندة')),
          F.text('title', 'Titre', t('Prochains événements', 'الفعاليات القادمة')),
          F.number('count', 'Nombre d’événements affichés', 3),
          F.text('link_label', 'Texte du lien', t('Tout l’agenda', 'كل الأجندة')),
          F.text('empty', 'Message s’il n’y a aucun événement', t('Les prochains événements seront annoncés ici très bientôt.', 'سيتمّ الإعلان عن الفعاليات القادمة هنا قريبًا.')),
        ],
      },
      {
        key: 'cycles', label: 'Nos cycles', fields: [
          F.text('kicker', 'Surtitre', t('Notre parcours', 'مسارنا')),
          F.text('title', 'Titre', t('Un parcours continu, de la maternelle au baccalauréat', 'مسارٌ متواصل، من التعليم الأولي إلى البكالوريا')),
          F.textarea('subtitle', 'Sous-titre', t('Du primaire au lycée, la continuité du parcours favorise une meilleure connaissance des élèves, de leur progression et de leurs besoins.', 'من الابتدائي إلى الثانوي، تتيح استمرارية المسار معرفةً أعمق بالتلاميذ وبتقدّمهم وحاجاتهم.')),
          F.list('items', 'Cycles', [
            F.text('name', 'Nom'),
            F.text('levels', 'Niveaux'),
            F.textarea('text', 'Texte'),
            F.image('image', 'Image'),
            F.link('link', 'Lien'),
            F.select('color', 'Couleur', [{ value: 'yellow', label: 'Jaune' }, { value: 'orange', label: 'Orange' }, { value: 'sky', label: 'Bleu ciel' }], 'yellow'),
          ], [
            { name: t('Maternelle & Primaire', 'التعليم الأولي والابتدائي'), levels: t('De la petite section à la 6e année', 'من القسم الصغير إلى المستوى السادس'), text: t('Dès le primaire, plusieurs enseignants spécialisés interviennent, notamment en mathématiques, en anglais, en éducation islamique et en éducation physique.', 'منذ الابتدائي، يتدخّل عدّة أساتذة متخصّصين، لا سيما في الرياضيات والإنجليزية والتربية الإسلامية والتربية البدنية.'), image: { src: '/img/default/primaire.jpg', alt: t('Établissement maternelle et primaire', 'مؤسسة التعليم الأولي والابتدائي') }, link: '/cycles/maternelle-primaire', color: 'yellow' },
            { name: t('Collège', 'الإعدادي'), levels: t('De la 1re à la 3e année collégiale', 'من الأولى إلى الثالثة إعدادي'), text: t('Ouvert en 2007 pour prolonger le parcours des élèves et préserver la continuité de leur accompagnement pédagogique.', 'افتُتح سنة 2007 لمواصلة مسار التلاميذ والحفاظ على استمرارية مواكبتهم التربوية.'), image: { src: '/img/default/college.jpg', alt: t('Établissement collège', 'مؤسسة التعليم الإعدادي') }, link: '/cycles/college', color: 'orange' },
            { name: t('Lycée', 'الثانوي التأهيلي'), levels: t('Du tronc commun à la 2e année du baccalauréat', 'من الجذع المشترك إلى الثانية باكالوريا'), text: t('Créé en 2013 pour accompagner les élèves jusqu’au baccalauréat.', 'أُحدث سنة 2013 لمرافقة التلاميذ حتى البكالوريا.'), image: { src: '/img/default/lycee.jpg', alt: t('Établissement lycée', 'مؤسسة التعليم الثانوي') }, link: '/cycles/lycee', color: 'sky' },
          ]),
        ],
      },
      {
        key: 'project', label: 'Notre projet', fields: [
          F.text('kicker', 'Surtitre', t('Notre projet', 'مشروعنا')),
          F.text('title', 'Titre', t('Une école qui prépare à la vie, pas seulement aux examens', 'مدرسةٌ تُعِدّ للحياة، لا للامتحانات فقط')),
          F.textarea('text', 'Texte', t('Au Groupe Scolaire Al Mountada, la réussite scolaire est essentielle, mais elle ne constitue pas une finalité isolée. Une éducation réussie permet à l’enfant d’acquérir les savoirs nécessaires à son parcours tout en développant les qualités humaines qui lui permettront de s’épanouir.', 'في مجموعة مدارس المنتدى، النجاح الدراسي أساسي، لكنه ليس غاية في حدّ ذاته. فالتربية الناجحة تمكّن الطفل من اكتساب المعارف اللازمة لمساره، مع تنمية الصفات الإنسانية التي تتيح له التفتّح.')),
          F.text('button_label', 'Texte du bouton', t('Découvrir notre projet', 'اكتشفوا مشروعنا')),
          F.link('button_link', 'Lien du bouton', '/a-propos'),
          F.list('items', 'Piliers', [F.text('title', 'Titre'), F.textarea('text', 'Texte')], [
            { title: t('Excellence académique', 'التميّز الأكاديمي'), text: t('Un enseignement rigoureux, attentif à la progression de chaque élève.', 'تعليمٌ صارم ومنتبه لتقدّم كلّ تلميذ.') },
            { title: t('Continuité du parcours', 'استمرارية المسار'), text: t('Un accompagnement pensé de la maternelle au baccalauréat.', 'مواكبةٌ مُصمَّمة من التعليم الأولي إلى البكالوريا.') },
            { title: t('Partenariat avec les familles', 'الشراكة مع الأسر'), text: t('Les parents, partenaires à part entière du parcours de l’enfant.', 'الآباء شركاء كاملون في مسار الطفل.') },
            { title: t('Identité et ouverture', 'الهوية والانفتاح'), text: t('Des élèves attachés à leur identité marocaine et ouverts sur le monde.', 'تلاميذ متشبّثون بهويتهم المغربية ومنفتحون على العالم.') },
          ]),
        ],
      },
      {
        key: 'news', label: 'Dernières actualités (blog)', fields: [
          F.text('kicker', 'Surtitre', t('Vie à l’école', 'الحياة المدرسية')),
          F.text('title', 'Titre', t('Dernières actualités', 'آخر المستجدّات')),
          F.number('count', 'Nombre d’articles affichés', 3),
          F.text('link_label', 'Texte du lien', t('Toutes les actualités', 'كل المستجدّات')),
        ],
      },
      {
        key: 'video', label: 'Vidéo de présentation', visible: false, fields: [
          F.text('title', 'Titre', t('Al Mountada en images', 'المنتدى بالصور')),
          F.video('video', 'Vidéo (lien YouTube ou fichier MP4)'),
        ],
      },
      {
        key: 'cta', label: 'Bandeau pré-inscription', fields: [
          F.text('title', 'Titre', t('Pré-inscriptions ouvertes', 'التسجيل القبلي مفتوح')),
          F.textarea('text', 'Texte', t('Remplissez le formulaire de pré-inscription : notre équipe vous recontacte pour vous présenter l’école et organiser une rencontre.', 'املؤوا استمارة التسجيل القبلي: سيتواصل معكم فريقنا لتقديم المدرسة وتنظيم لقاء.')),
          F.text('button_label', 'Texte du bouton', t('Je pré-inscris mon enfant', 'أسجّل طفلي')),
        ],
      },
      EXTRA,
    ],
  },

  // ───────────────────────── À PROPOS ─────────────────────────
  {
    key: 'about', path: 'a-propos', label: 'À propos',
    menu: t('À propos', 'من نحن'),
    seo: seo(
      t('À propos | Histoire, vision et valeurs | Al Mountada', 'من نحن | التاريخ والرؤية والقيم | المنتدى'),
      t('Fondé en 2004, le Groupe Scolaire Al Mountada forme des générations compétentes, épanouies et responsables, attachées à leur identité et ouvertes sur le monde.', 'تأسّست مجموعة مدارس المنتدى سنة 2004 لتكوين أجيال كفؤة ومتفتّحة ومسؤولة، متشبّثة بهويتها ومنفتحة على العالم.')
    ),
    sections: [
      {
        key: 'intro', label: 'Introduction', fields: [
          F.text('kicker', 'Surtitre', t('Qui sommes-nous', 'من نحن')),
          F.text('title', 'Titre', t('Une école née d’une conviction pédagogique', 'مدرسةٌ وُلدت من قناعة تربوية')),
          F.textarea('text', 'Texte', t('Fondé en 2004 par un professionnel de l’enseignement et de la direction pédagogique, le Groupe Scolaire Al Mountada est une institution éducative privée marocaine qui propose un parcours scolaire continu, de la maternelle au baccalauréat.', 'أسّس مجموعة مدارس المنتدى سنة 2004 مهنيٌّ في التعليم والإدارة التربوية، وهي مؤسسة تعليمية خاصة مغربية تقترح مسارًا دراسيًا متواصلًا من التعليم الأولي إلى البكالوريا.')),
          F.image('image', 'Image', '/img/default/college.jpg', t('Établissement Al Mountada', 'مؤسسة المنتدى')),
        ],
      },
      {
        key: 'history', label: 'Notre histoire', fields: [
          F.text('title', 'Titre', t('Notre histoire', 'تاريخنا')),
          F.textarea('text', 'Texte', t('Avant de fonder Al Mountada, son créateur a exercé dans l’enseignement privé puis assumé des responsabilités de direction pédagogique. Convaincu de la nécessité d’une éducation exigeante, structurée et proche des besoins des enfants et de leurs parents, il fonde l’école en 2004 et reste pleinement impliqué dans sa direction pédagogique.', 'قبل تأسيس المنتدى، اشتغل مؤسّسها في التعليم الخصوصي ثم تولّى مسؤوليات الإدارة التربوية. واقتناعًا منه بضرورة تربية متطلّبة ومنظّمة وقريبة من حاجات الأطفال وآبائهم، أسّس المدرسة سنة 2004، وظلّ منخرطًا بالكامل في إدارتها التربوية.')),
          F.list('timeline', 'Frise chronologique', [F.text('year', 'Année'), F.text('title', 'Titre'), F.textarea('text', 'Texte')], [
            { year: t('2004', '2004'), title: t('Fondation de l’école', 'تأسيس المدرسة'), text: t('Une approche fondée sur la qualité de l’enseignement, la proximité avec les familles et la transmission des valeurs.', 'مقاربةٌ قائمة على جودة التعليم والقرب من الأسر ونقل القيم.') },
            { year: t('2007', '2007'), title: t('Ouverture du collège', 'افتتاح السلك الإعدادي'), text: t('Prolonger le parcours des élèves et préserver la continuité de leur accompagnement.', 'مواصلة مسار التلاميذ والحفاظ على استمرارية مواكبتهم.') },
            { year: t('2013', '2013'), title: t('Création du lycée', 'إحداث السلك الثانوي'), text: t('Accompagner les élèves jusqu’au baccalauréat.', 'مرافقة التلاميذ حتى البكالوريا.') },
            { year: t('2026', '2026'), title: t('Une nouvelle étape', 'مرحلة جديدة'), text: t('Consolider nos fondamentaux et faire évoluer notre projet éducatif pour préparer les générations de demain.', 'ترسيخ ثوابتنا وتطوير مشروعنا التربوي لإعداد أجيال الغد.') },
          ]),
        ],
      },
      {
        key: 'vision', label: 'Vision', fields: [
          F.text('kicker', 'Surtitre', t('Notre vision', 'رؤيتنا')),
          F.text('title', 'Titre', t('Former les générations qui construiront le Maroc de demain', 'تكوين الأجيال التي ستبني مغرب الغد')),
          F.textarea('text', 'Texte', t('Devenir une institution éducative marocaine de référence, reconnue pour sa capacité à former des générations compétentes, épanouies, responsables et profondément attachées à leur identité, tout en étant ouvertes sur le monde et préparées aux défis de l’avenir.', 'أن نصبح مؤسسة تعليمية مغربية مرجعية، معروفة بقدرتها على تكوين أجيال كفؤة ومتفتّحة ومسؤولة ومتشبّثة بعمق بهويتها، ومنفتحة في الوقت نفسه على العالم ومستعدّة لتحدّيات المستقبل.')),
        ],
      },
      {
        key: 'mission', label: 'Mission', fields: [
          F.text('kicker', 'Surtitre', t('Notre mission', 'مهمّتنا')),
          F.text('title', 'Titre', t('Éduquer, accompagner et révéler le potentiel de chaque élève', 'التربية والمواكبة وإبراز إمكانات كلّ تلميذ')),
          F.list('items', 'Axes', [F.text('title', 'Titre'), F.textarea('text', 'Texte')], [
            { title: t('Cultiver l’excellence académique', 'ترسيخ التميّز الأكاديمي'), text: t('Un enseignement rigoureux, adapté aux niveaux et attentif à la progression de chaque élève.', 'تعليمٌ صارم، ملائم للمستويات ومنتبه لتقدّم كلّ تلميذ.') },
            { title: t('Développer les compétences pour la vie', 'تنمية كفايات الحياة'), text: t('Autonomie, confiance en soi, esprit critique, communication, créativité et sens des responsabilités.', 'الاستقلالية، الثقة بالنفس، الحسّ النقدي، التواصل، الإبداع وروح المسؤولية.') },
            { title: t('Transmettre les valeurs et préserver l’identité', 'نقل القيم والحفاظ على الهوية'), text: t('Ancrer les élèves dans leurs références religieuses, leur identité marocaine et leur mémoire nationale, dans l’ouverture et le respect.', 'ترسيخ التلاميذ في مرجعياتهم الدينية وهويتهم المغربية وذاكرتهم الوطنية، في إطار من الانفتاح والاحترام.') },
            { title: t('Construire un partenariat avec les familles', 'بناء شراكة مع الأسر'), text: t('Une relation fondée sur la confiance, la communication et la responsabilité partagée.', 'علاقةٌ قائمة على الثقة والتواصل والمسؤولية المشتركة.') },
            { title: t('Préparer aux mutations du monde', 'الإعداد لتحوّلات العالم'), text: t('Faire évoluer les pratiques pédagogiques pour préparer aux transformations sociales, scientifiques et technologiques.', 'تطوير الممارسات التربوية للإعداد للتحوّلات الاجتماعية والعلمية والتكنولوجية.') },
            { title: t('Former des citoyens engagés', 'تكوين مواطنين ملتزمين'), text: t('Encourager le civisme, la solidarité, le respect de l’environnement et l’engagement collectif.', 'تشجيع روح المواطنة والتضامن واحترام البيئة والالتزام الجماعي.') },
          ]),
        ],
      },
      {
        key: 'philosophy', label: 'Philosophie éducative', fields: [
          F.text('title', 'Titre', t('Une école pour réussir sa vie, et pas uniquement ses examens', 'مدرسةٌ للنجاح في الحياة، لا في الامتحانات فقط')),
          F.list('items', 'Apprentissages', [F.text('text', 'Texte')], [
            { text: t('Apprendre à réfléchir.', 'أن نتعلّم التفكير.') }, { text: t('Apprendre à communiquer.', 'أن نتعلّم التواصل.') },
            { text: t('Apprendre à respecter.', 'أن نتعلّم الاحترام.') }, { text: t('Apprendre à entreprendre.', 'أن نتعلّم المبادرة.') },
            { text: t('Apprendre à vivre avec les autres.', 'أن نتعلّم العيش مع الآخرين.') }, { text: t('Apprendre à faire des choix responsables.', 'أن نتعلّم اتخاذ قرارات مسؤولة.') },
            { text: t('Apprendre à devenir soi-même.', 'أن نتعلّم أن نكون أنفسنا.') },
          ]),
        ],
      },
      {
        key: 'values', label: 'Valeurs', fields: [
          F.text('kicker', 'Surtitre', t('Nos valeurs', 'قيمنا')),
          F.text('title', 'Titre', t('Ce qui nous guide', 'ما يوجّهنا')),
          F.list('items', 'Valeurs', [F.text('title', 'Titre'), F.textarea('text', 'Texte')], [
            { title: t('L’excellence', 'التميّز'), text: t('Permettre à chaque élève de progresser et de donner le meilleur de lui-même.', 'تمكين كلّ تلميذ من التقدّم وإعطاء أفضل ما لديه.') },
            { title: t('La confiance et le partenariat avec les familles', 'الثقة والشراكة مع الأسر'), text: t('L’éducation est une responsabilité partagée, fondée sur l’écoute et le dialogue.', 'التربية مسؤولية مشتركة، قائمة على الإصغاء والحوار.') },
            { title: t('L’identité et l’enracinement', 'الهوية والتجذّر'), text: t('Les valeurs religieuses, l’identité marocaine et la mémoire nationale comme socle.', 'القيم الدينية والهوية المغربية والذاكرة الوطنية أساسًا.') },
            { title: t('Le respect et l’ouverture', 'الاحترام والانفتاح'), text: t('Le dialogue, la tolérance et la capacité à vivre ensemble.', 'الحوار والتسامح والقدرة على العيش المشترك.') },
            { title: t('L’égalité des chances', 'تكافؤ الفرص'), text: t('Chaque enfant porte un potentiel qui mérite d’être reconnu et accompagné.', 'لكلّ طفل إمكانات تستحقّ الاعتراف والمواكبة.') },
            { title: t('La solidarité et la citoyenneté', 'التضامن والمواطنة'), text: t('Le sens du partage, de l’engagement et de l’intérêt général.', 'روح التقاسم والالتزام والمصلحة العامة.') },
            { title: t('L’espoir et la confiance dans l’avenir', 'الأمل والثقة في المستقبل'), text: t('Chaque enfant peut apprendre, évoluer et contribuer positivement à son environnement.', 'كلّ طفل قادر على التعلّم والتطوّر والإسهام الإيجابي في محيطه.') },
          ]),
        ],
      },
      {
        key: 'manifesto', label: 'Phrase manifeste', fields: [
          F.textarea('quote', 'Citation', t('Nous croyons que chaque enfant porte en lui une promesse d’avenir. Notre mission est de lui donner les connaissances, les valeurs et les compétences nécessaires pour la révéler.', 'نؤمن بأنّ كلّ طفل يحمل في داخله وعدًا بالمستقبل، ومهمّتنا أن نمنحه المعارف والقيم والكفايات اللازمة ليكشف عنه.')),
        ],
      },
      EXTRA,
    ],
  },
];

// ───────────────────────── PAGES CYCLES ─────────────────────────
function cyclePage(key, path, label, menu, seoData, hero, highlights, site, category) {
  return {
    key, path, label, menu, seo: seoData, category,
    sections: [
      {
        key: 'hero', label: 'En-tête', fields: [
          F.text('title', 'Titre', hero.title),
          F.text('levels', 'Niveaux', hero.levels),
          F.textarea('text', 'Texte d’introduction', hero.text),
          F.image('image', 'Image', hero.image, hero.alt),
        ],
      },
      {
        key: 'highlights', label: 'Temps forts', fields: [
          F.text('title', 'Titre', t('Ce qui fait la différence', 'ما يميّزنا')),
          F.list('items', 'Points', [F.text('title', 'Titre'), F.textarea('text', 'Texte')], highlights),
        ],
      },
      {
        key: 'gallery', label: 'Galerie photos', visible: false, fields: [
          F.text('title', 'Titre', t('En images', 'بالصور')),
          F.list('images', 'Images', [F.image('image', 'Image')]),
        ],
      },
      {
        key: 'location', label: 'Adresse de l’établissement', fields: [
          F.text('title', 'Titre', t('Où nous trouver', 'أين تجدوننا')),
          F.select('site', 'Établissement affiché', SITE_OPTIONS, site),
        ],
      },
      {
        key: 'news', label: 'Actualités du cycle', fields: [
          F.text('title', 'Titre', t('Actualités du cycle', 'مستجدّات السلك')),
          F.number('count', 'Nombre d’articles', 3),
        ],
      },
      EXTRA,
    ],
  };
}

PAGES.push(
  cyclePage('cycle_primaire', 'cycles/maternelle-primaire', 'Cycle : Maternelle & Primaire', t('Maternelle & Primaire', 'الأولي والابتدائي'),
    seo(t('Maternelle et primaire | Al Mountada Casablanca', 'التعليم الأولي والابتدائي | المنتدى'), t('Maternelle et primaire à Al Mountada : des enseignants spécialisés, l’anglais et la lecture au cœur des apprentissages.', 'التعليم الأولي والابتدائي بالمنتدى: أساتذة متخصّصون، والإنجليزية والقراءة في قلب التعلّمات.')),
    { title: t('Maternelle & Primaire', 'التعليم الأولي والابتدائي'), levels: t('De la petite section à la 6e année', 'من القسم الصغير إلى المستوى السادس'), text: t('Les premières années posent les fondations : lire, compter, s’exprimer, vivre avec les autres. L’enfant y construit sa confiance et le goût d’apprendre.', 'السنوات الأولى تضع الأسس: القراءة والحساب والتعبير والعيش مع الآخرين. فيها يبني الطفل ثقته وحبّه للتعلّم.'), image: '/img/default/primaire.jpg', alt: t('Établissement maternelle et primaire, Hay Errahma', 'مؤسسة التعليم الأولي والابتدائي، حي الرحمة') },
    [
      { title: t('Des enseignants spécialisés', 'أساتذة متخصّصون'), text: t('Dès le primaire, plusieurs enseignants spécialisés interviennent, notamment en mathématiques, en anglais, en éducation islamique et en éducation physique.', 'منذ الابتدائي، يتدخّل عدّة أساتذة متخصّصين، لا سيما في الرياضيات والإنجليزية والتربية الإسلامية والتربية البدنية.') },
      { title: t('L’anglais', 'اللغة الإنجليزية'), text: t('L’établissement prévoit trois heures hebdomadaires d’anglais dès les niveaux concernés du primaire, selon son organisation pédagogique.', 'تخصّص المؤسسة ثلاث ساعات أسبوعيًا للغة الإنجليزية ابتداءً من المستويات المعنية بالابتدائي، حسب تنظيمها التربوي.') },
      { title: t('Le défi de lecture', 'تحدّي القراءة'), text: t('Les élèves sont encouragés à lire régulièrement, et les familles suivent leurs progrès grâce à un dispositif numérique dédié.', 'يُشجَّع التلاميذ على القراءة بانتظام، وتتابع الأسر تقدّمهم عبر منصّة رقمية مخصّصة.') },
    ], '0', 'maternelle-primaire'),
  cyclePage('cycle_college', 'cycles/college', 'Cycle : Collège', t('Collège', 'الإعدادي'),
    seo(t('Collège | Al Mountada Casablanca', 'الإعدادي | المنتدى'), t('Le collège Al Mountada : continuité du parcours, compétences humaines et citoyenneté, de la 1re à la 3e année collégiale.', 'إعدادية المنتدى: استمرارية المسار، الكفايات الإنسانية والمواطنة، من الأولى إلى الثالثة إعدادي.')),
    { title: t('Collège', 'الإعدادي'), levels: t('De la 1re à la 3e année collégiale', 'من الأولى إلى الثالثة إعدادي'), text: t('Le collège est l’âge des méthodes et de l’autonomie. Ouvert en 2007, il prolonge le parcours des élèves dans la continuité de leur accompagnement.', 'الإعدادي مرحلة المنهجية والاستقلالية. افتُتح سنة 2007 لمواصلة مسار التلاميذ في استمرارية لمواكبتهم.'), image: '/img/default/college.jpg', alt: t('Établissement collège, Lotissement Ennour', 'مؤسسة التعليم الإعدادي، تجزئة النور') },
    [
      { title: t('La continuité du parcours', 'استمرارية المسار'), text: t('Une meilleure connaissance de chaque élève, de sa progression et de ses besoins, et une relation durable avec les familles.', 'معرفةٌ أعمق بكلّ تلميذ وبتقدّمه وحاجاته، وعلاقةٌ دائمة مع الأسر.') },
      { title: t('Les compétences humaines', 'الكفايات الإنسانية'), text: t('Communication, confiance en soi, créativité, esprit critique, travail en équipe et autonomie.', 'التواصل، الثقة بالنفس، الإبداع، الحسّ النقدي، العمل الجماعي والاستقلالية.') },
      { title: t('Citoyenneté et solidarité', 'المواطنة والتضامن'), text: t('Participation aux événements nationaux, actions solidaires et sensibilisation à l’environnement.', 'المشاركة في المناسبات الوطنية، والأعمال التضامنية، والتوعية البيئية.') },
    ], '1', 'college'),
  cyclePage('cycle_lycee', 'cycles/lycee', 'Cycle : Lycée', t('Lycée', 'الثانوي'),
    seo(t('Lycée | Al Mountada Casablanca', 'الثانوي التأهيلي | المنتدى'), t('Le lycée Al Mountada accompagne les élèves du tronc commun au baccalauréat et les prépare aux défis de demain.', 'ثانوية المنتدى ترافق التلاميذ من الجذع المشترك إلى البكالوريا وتُعِدّهم لتحدّيات الغد.')),
    { title: t('Lycée', 'الثانوي التأهيلي'), levels: t('Du tronc commun à la 2e année du baccalauréat', 'من الجذع المشترك إلى الثانية باكالوريا'), text: t('Créé en 2013, le lycée accompagne les élèves jusqu’au baccalauréat et les aide à préparer la suite de leur parcours.', 'أُحدثت الثانوية سنة 2013 لمرافقة التلاميذ حتى البكالوريا ومساعدتهم على الإعداد لما بعدها.'), image: '/img/default/lycee.jpg', alt: t('Établissement lycée, Lotissement Ennour', 'مؤسسة التعليم الثانوي، تجزئة النور') },
    [
      { title: t('Jusqu’au baccalauréat', 'حتى البكالوريا'), text: t('Un accompagnement continu jusqu’à l’examen du baccalauréat.', 'مواكبةٌ مستمرّة حتى امتحان البكالوريا.') },
      { title: t('Langues et ouverture', 'اللغات والانفتاح'), text: t('Des compétences linguistiques renforcées pour préparer les élèves aux opportunités futures.', 'كفايات لغوية معزّزة لإعداد التلاميذ لفرص المستقبل.') },
      { title: t('Préparer l’avenir', 'الإعداد للمستقبل'), text: t('Préparer les élèves aux transformations sociales, scientifiques, technologiques et professionnelles.', 'إعداد التلاميذ للتحوّلات الاجتماعية والعلمية والتكنولوجية والمهنية.') },
    ], '2', 'lycee'),
);

// ───────────────────────── PAGES DE LISTE ET FORMULAIRES ─────────────────────────
const header = (kicker, title, text) => ({
  key: 'header', label: 'En-tête', fields: [
    F.text('kicker', 'Surtitre', kicker), F.text('title', 'Titre', title), F.textarea('text', 'Texte', text),
  ],
});

PAGES.push(
  {
    key: 'blog', path: 'actualites', label: 'Actualités (blog)', menu: t('Actualités', 'المستجدّات'),
    seo: seo(t('Actualités et vie à l’école | Al Mountada', 'المستجدّات والحياة المدرسية | المنتدى'), t('Projets, activités et temps forts de la vie scolaire au Groupe Scolaire Al Mountada.', 'مشاريع وأنشطة ولحظات بارزة من الحياة المدرسية بمجموعة مدارس المنتدى.')),
    sections: [header(t('Vie à l’école', 'الحياة المدرسية'), t('Actualités', 'المستجدّات'), t('Projets, activités et temps forts de nos élèves, de la maternelle au lycée.', 'مشاريع وأنشطة ولحظات بارزة لتلاميذنا، من التعليم الأولي إلى الثانوي.')), EXTRA],
  },
  {
    key: 'agenda', path: 'agenda', label: 'Agenda', menu: t('Agenda', 'الأجندة'),
    seo: seo(t('Agenda des événements | Al Mountada', 'أجندة الفعاليات | المنتدى'), t('Les prochains événements du Groupe Scolaire Al Mountada : rencontres, ateliers, conférences et temps forts.', 'الفعاليات القادمة لمجموعة مدارس المنتدى: لقاءات وورشات ومحاضرات.')),
    sections: [header(t('Agenda', 'الأجندة'), t('Les événements de l’école', 'فعاليات المدرسة'), t('Rencontres, ateliers, conférences et temps forts à venir.', 'لقاءات وورشات ومحاضرات ولحظات بارزة قادمة.')), EXTRA],
  },
  {
    key: 'contact', path: 'contact', label: 'Contact', menu: t('Contact', 'اتصلوا بنا'),
    seo: seo(t('Contact et accès | Al Mountada Casablanca', 'الاتصال والوصول | المنتدى'), t('Adresses, téléphones et plans d’accès des établissements maternelle-primaire, collège et lycée Al Mountada à Casablanca.', 'عناوين وهواتف وخرائط الوصول إلى مؤسسات المنتدى بالدار البيضاء.')),
    sections: [header(t('Contact', 'اتصلوا بنا'), t('Nos établissements', 'مؤسساتنا'), t('Trois établissements à Casablanca, à Sidi Othmane. Retrouvez ci-dessous leurs coordonnées et leur plan d’accès.', 'ثلاث مؤسسات بالدار البيضاء، بسيدي عثمان. تجدون أسفله عناوينها وخرائط الوصول إليها.')), EXTRA],
  },
  {
    key: 'preinscription', path: 'pre-inscription', label: 'Pré-inscription', menu: t('Pré-inscription', 'التسجيل القبلي'),
    seo: seo(t('Pré-inscription | Al Mountada', 'التسجيل القبلي | المنتدى'), t('Pré-inscrivez votre enfant au Groupe Scolaire Al Mountada, de la petite section au baccalauréat.', 'سجّلوا طفلكم قبليًا بمجموعة مدارس المنتدى، من القسم الصغير إلى البكالوريا.')),
    sections: [
      header(t('Pré-inscription', 'التسجيل القبلي'), t('Pré-inscrire mon enfant', 'التسجيل القبلي لطفلي'), t('Remplissez ce formulaire en quelques minutes. Notre équipe vous recontacte pour vous présenter l’école et organiser une rencontre.', 'املؤوا هذه الاستمارة في دقائق. سيتواصل معكم فريقنا لتقديم المدرسة وتنظيم لقاء.')),
      {
        key: 'steps', label: 'Étapes (colonne de droite)', fields: [
          F.text('title', 'Titre', t('Comment ça se passe ?', 'كيف تتمّ العملية؟')),
          F.list('items', 'Étapes', [F.text('title', 'Titre'), F.textarea('text', 'Texte')], [
            { title: t('Vous remplissez le formulaire', 'تملؤون الاستمارة'), text: t('Quelques informations sur votre enfant et vos coordonnées.', 'بعض المعلومات عن طفلكم ومعلومات الاتصال بكم.') },
            { title: t('Nous vous recontactons', 'نتواصل معكم'), text: t('Notre équipe vous appelle pour répondre à vos questions.', 'يتّصل بكم فريقنا للإجابة عن أسئلتكم.') },
            { title: t('Nous nous rencontrons', 'نلتقي'), text: t('Une rencontre et une visite de l’établissement concerné.', 'لقاءٌ وزيارة للمؤسسة المعنية.') },
          ]),
        ],
      },
      {
        key: 'form', label: 'Formulaire', fields: [
          F.textarea('consent', 'Texte de consentement (case à cocher)', t('J’accepte que mes données soient utilisées par le Groupe Scolaire Al Mountada pour traiter ma demande de pré-inscription, conformément à la loi 09-08 relative à la protection des données personnelles.', 'أوافق على استعمال مجموعة مدارس المنتدى لمعطياتي لمعالجة طلب التسجيل القبلي، وفقًا للقانون 09-08 المتعلّق بحماية المعطيات الشخصية.')),
          F.text('button', 'Texte du bouton d’envoi', t('Envoyer ma demande', 'إرسال الطلب')),
          F.textarea('success', 'Message de confirmation', t('Merci ! Votre demande de pré-inscription a bien été envoyée. Notre équipe vous recontacte très prochainement.', 'شكرًا! تمّ إرسال طلب التسجيل القبلي بنجاح. سيتواصل معكم فريقنا قريبًا.')),
        ],
      },
    ],
  },
);

// Ordre du menu principal (les pages libres « dans le menu » s’ajoutent après « Agenda »).
const MENU = ['home', 'about', 'cycles', 'blog', 'agenda', 'contact'];

// ───────────────────────── RÉGLAGES GÉNÉRAUX ─────────────────────────
const SETTINGS_FIELDS = [
  F.text('site_name', 'Nom du site', t('Groupe Scolaire Al Mountada', 'مجموعة مدارس المنتدى')),
  F.text('signature', 'Signature', t('Ancrés dans nos valeurs. Ouverts sur demain.', 'متجذّرون في قيمنا. منفتحون على الغد.')),
  F.text('cta_label', 'Bouton d’en-tête', t('Pré-inscription', 'التسجيل القبلي')),
  F.textarea('footer_text', 'Texte du pied de page', t('Une école de vie, d’excellence et de valeurs, ouverte sur demain. De la maternelle au baccalauréat, à Casablanca depuis 2004.', 'مدرسةٌ للحياة والتميّز والقيم، منفتحة على الغد. من التعليم الأولي إلى البكالوريا، بالدار البيضاء منذ 2004.')),
  F.list('sites', 'Établissements (adresses, téléphones, cartes)', [
    F.text('name', 'Nom'),
    F.text('address', 'Adresse'),
    F.text('phones', 'Téléphones'),
    F.text('email', 'E-mail'),
    F.text('map_query', 'Adresse pour la carte Google Maps (ou coordonnées « lat,lng »)'),
    F.image('image', 'Photo'),
    F.select('color', 'Couleur', [{ value: 'yellow', label: 'Jaune' }, { value: 'orange', label: 'Orange' }, { value: 'sky', label: 'Bleu ciel' }], 'yellow'),
  ], [
    { name: t('Maternelle & Primaire', 'التعليم الأولي والابتدائي'), address: t('Hay Errahma, Rue 23, N° 14-16, Sidi Othmane, Casablanca', 'حي الرحمة، زنقة 23، رقم 14-16، سيدي عثمان، الدار البيضاء'), phones: t('05 22 71 93 54 · 05 22 72 23 32', '05 22 71 93 54 · 05 22 72 23 32'), email: t('groupescolairealmountada@gmail.com', 'groupescolairealmountada@gmail.com'), map_query: t('Groupe Scolaire Al Mountada, Hay Errahma Rue 23, Sidi Othmane, Casablanca', 'Groupe Scolaire Al Mountada, Hay Errahma Rue 23, Sidi Othmane, Casablanca'), image: { src: '/img/default/primaire.jpg', alt: t('Établissement maternelle et primaire', 'مؤسسة التعليم الأولي والابتدائي') }, color: 'yellow' },
    { name: t('Collège', 'الإعدادي'), address: t('Lotissement Ennour, G/D, N° 73, Sidi Othmane, Casablanca', 'تجزئة النور، م/د، رقم 73، سيدي عثمان، الدار البيضاء'), phones: t('05 22 59 67 38 · GSM 06 61 67 90 89', '05 22 59 67 38 · 06 61 67 90 89'), email: t('gsalmountada@gmail.com', 'gsalmountada@gmail.com'), map_query: t('Groupe Scolaire Al Mountada Collège, Lotissement Ennour 73, Sidi Othmane, Casablanca', 'Groupe Scolaire Al Mountada Collège, Lotissement Ennour 73, Sidi Othmane, Casablanca'), image: { src: '/img/default/college.jpg', alt: t('Établissement collège', 'مؤسسة التعليم الإعدادي') }, color: 'orange' },
    { name: t('Lycée', 'الثانوي التأهيلي'), address: t('Lotissement Ennour, G/D, N° 68, Sidi Othmane, Casablanca', 'تجزئة النور، م/د، رقم 68، سيدي عثمان، الدار البيضاء'), phones: t('05 22 56 18 28', '05 22 56 18 28'), email: t('almountadasc@gmail.com', 'almountadasc@gmail.com'), map_query: t('Al Mountada Scientifique, Lotissement Ennour 68, Sidi Othmane, Casablanca', 'Al Mountada Scientifique, Lotissement Ennour 68, Sidi Othmane, Casablanca'), image: { src: '/img/default/lycee.jpg', alt: t('Établissement lycée', 'مؤسسة التعليم الثانوي') }, color: 'sky' },
  ]),
  F.link('facebook', 'Facebook (lien)', ''),
  F.link('instagram', 'Instagram (lien)', ''),
  F.link('youtube', 'YouTube (lien)', ''),
  F.link('linkedin', 'LinkedIn (lien)', ''),
  F.link('tiktok', 'TikTok (lien)', ''),
  F.image('og_image', 'Image de partage par défaut (réseaux sociaux)', '/img/og-default.png'),
  F.text('notify_emails', 'E-mails à prévenir à chaque pré-inscription (séparés par des virgules)', t('', '')),
];

// Niveaux du système marocain, de la petite section au baccalauréat.
const LEVELS = [
  { group: t('Maternelle', 'التعليم الأولي'), site: 0, items: [
    ['ps', 'Petite section', 'القسم الصغير'], ['ms', 'Moyenne section', 'القسم المتوسط'], ['gs', 'Grande section', 'القسم الكبير'] ] },
  { group: t('Primaire', 'الابتدائي'), site: 0, items: [
    ['p1', '1re année primaire', 'المستوى الأول ابتدائي'], ['p2', '2e année primaire', 'المستوى الثاني ابتدائي'], ['p3', '3e année primaire', 'المستوى الثالث ابتدائي'],
    ['p4', '4e année primaire', 'المستوى الرابع ابتدائي'], ['p5', '5e année primaire', 'المستوى الخامس ابتدائي'], ['p6', '6e année primaire', 'المستوى السادس ابتدائي'] ] },
  { group: t('Collège', 'الإعدادي'), site: 1, items: [
    ['c1', '1re année collégiale', 'الأولى إعدادي'], ['c2', '2e année collégiale', 'الثانية إعدادي'], ['c3', '3e année collégiale', 'الثالثة إعدادي'] ] },
  { group: t('Lycée', 'الثانوي التأهيلي'), site: 2, items: [
    ['tc', 'Tronc commun', 'الجذع المشترك'], ['b1', '1re année du baccalauréat', 'الأولى باكالوريا'], ['b2', '2e année du baccalauréat', 'الثانية باكالوريا'] ] },
];
const LEVEL_MAP = {};
LEVELS.forEach((g) => g.items.forEach(([v, fr, ar]) => { LEVEL_MAP[v] = { fr, ar, group: g.group, site: g.site }; }));

const CATEGORIES = [
  { value: 'general', label: t('Vie de l’école', 'حياة المدرسة') },
  { value: 'maternelle-primaire', label: t('Maternelle & Primaire', 'الأولي والابتدائي') },
  { value: 'college', label: t('Collège', 'الإعدادي') },
  { value: 'lycee', label: t('Lycée', 'الثانوي') },
];

const getPage = (key) => PAGES.find((p) => p.key === key);

// Champs des contenus dynamiques (articles, événements, pages libres), réutilisés par le back-office.
const SEO_FIELDS = [F.text('seo_title', 'Méta-titre (laisser vide = titre)'), F.textarea('seo_description', 'Méta-description (150 à 160 caractères conseillés)')];
const POST_FIELDS = [
  F.text('title', 'Titre'), F.textarea('excerpt', 'Résumé (affiché dans les listes)'), F.richtext('body', 'Contenu de l’article'),
  F.video('video', 'Vidéo (lien YouTube ou fichier MP4, facultatif)'), F.list('gallery', 'Galerie photos', [F.image('image', 'Image')]), ...SEO_FIELDS,
];
const EVENT_FIELDS = [
  F.text('title', 'Titre'), F.textarea('summary', 'Résumé'), F.text('location', 'Lieu'), F.richtext('body', 'Description détaillée'),
  F.video('video', 'Vidéo (facultatif)'), ...SEO_FIELDS,
];
const CUSTOM_FIELDS = [
  F.text('title', 'Titre de la page (et du menu)'), F.textarea('intro', 'Introduction'), F.richtext('body', 'Contenu'),
  F.video('video', 'Vidéo (facultatif)'), ...SEO_FIELDS,
];

module.exports = { POST_FIELDS, EVENT_FIELDS, CUSTOM_FIELDS, F, PAGES, MENU, SETTINGS_FIELDS, LEVELS, LEVEL_MAP, CATEGORIES, SITE_OPTIONS, getPage, t };
