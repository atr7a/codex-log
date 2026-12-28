export const LANGS = [["ar", "العربية"], ["en", "English"], ["fr", "Français"], ["es", "Español"], ["de", "Deutsch"], ["tr", "Türkçe"], ["ru", "Русский"], ["zh", "中文"]] as const;
// Columns follow LANGS without English, which is the key: ar, fr, es, de, tr, ru, zh.
const COLS = ["ar", "fr", "es", "de", "tr", "ru", "zh"];
const TABLE = `
Home|الرئيسية|Accueil|Inicio|Start|Ana sayfa|Главная|首页
Projects|المشاريع|Projets|Proyectos|Projekte|Projeler|Проекты|项目
Explore|استكشف|Explorer|Explorar|Entdecken|Keşfet|Поиск|探索
Live library|المكتبة الحية|Bibliothèque en direct|Biblioteca en vivo|Live-Bibliothek|Canlı kütüphane|Живая библиотека|在线书库
Collection|مجموعتي|Collection|Colección|Sammlung|Koleksiyon|Коллекция|收藏
Settings|الإعدادات|Réglages|Ajustes|Einstellungen|Ayarlar|Настройки|设置
Close|إغلاق|Fermer|Cerrar|Schließen|Kapat|Закрыть|关闭
Theme|المظهر|Thème|Tema|Design|Tema|Тема|主题
Site language|لغة الموقع|Langue du site|Idioma del sitio|Sprache der Seite|Site dili|Язык сайта|网站语言
Translate chats to|ترجمة المحادثات إلى|Traduire les chats en|Traducir chats a|Chats übersetzen in|Sohbetleri çevir|Переводить чаты на|对话翻译为
Reading size|حجم خط القراءة|Taille du texte|Tamaño de texto|Schriftgröße|Yazı boyutu|Размер текста|字号
Real conversations with every AI|محادثات حقيقية مع كل نماذج الذكاء|De vraies conversations avec chaque IA|Conversaciones reales con cada IA|Echte Gespräche mit jeder KI|Her yapay zekâyla gerçek sohbetler|Настоящие диалоги с каждым ИИ|与各种 AI 的真实对话
Read the prompts, follow the fixes, take the files.|اقرأ الأوامر، تتبّع التصحيحات، وخذ الملفات.|Lisez les prompts, suivez les corrections, prenez les fichiers.|Lee los prompts, sigue las correcciones, llévate los archivos.|Prompts lesen, Korrekturen verfolgen, Dateien mitnehmen.|İstemleri oku, düzeltmeleri izle, dosyaları al.|Читайте запросы, следите за правками, берите файлы.|阅读提示词，跟随修改过程，带走文件。
Search a problem, technology or file…|ابحث عن مشكلة أو تقنية أو ملف…|Chercher un problème, une techno, un fichier…|Busca un problema, tecnología o archivo…|Problem, Technik oder Datei suchen…|Sorun, teknoloji veya dosya ara…|Проблема, технология или файл…|搜索问题、技术或文件…
Search|بحث|Rechercher|Buscar|Suchen|Ara|Найти|搜索
Surprise me|فاجئني|Surprenez-moi|Sorpréndeme|Überrasch mich|Şaşırt beni|Удиви меня|随便看看
conversations|محادثة|conversations|conversaciones|Gespräche|sohbet|диалогов|个对话
messages|رسالة|messages|mensajes|Nachrichten|mesaj|сообщений|条消息
with files|فيها ملفات|avec fichiers|con archivos|mit Dateien|dosyalı|с файлами|含文件
Models|النماذج|Modèles|Modelos|Modelle|Modeller|Модели|模型
Categories|التصنيفات|Catégories|Categorías|Kategorien|Kategoriler|Категории|分类
Continue reading|تابع القراءة|Reprendre la lecture|Seguir leyendo|Weiterlesen|Okumaya devam et|Продолжить чтение|继续阅读
Picked conversations|محادثات مختارة|Sélection|Selección|Auswahl|Seçilenler|Избранное|精选对话
View all|عرض الكل|Tout voir|Ver todo|Alle ansehen|Tümünü gör|Все|查看全部
Programming|برمجة|Programmation|Programación|Programmierung|Programlama|Программирование|编程
Frontend & design|واجهات وتصميم|Interface et design|Frontend y diseño|Frontend & Design|Arayüz ve tasarım|Фронтенд и дизайн|前端与设计
Research|بحث وتحليل|Recherche|Investigación|Recherche|Araştırma|Исследования|研究分析
Prompting|هندسة الأوامر|Prompts|Prompts|Prompting|İstem yazımı|Промптинг|提示工程
Larger builds|مشاريع موسّعة|Grands projets|Proyectos grandes|Größere Projekte|Büyük projeler|Крупные проекты|大型项目
All models|كل النماذج|Tous les modèles|Todos los modelos|Alle Modelle|Tüm modeller|Все модели|全部模型
All categories|كل التصنيفات|Toutes les catégories|Todas las categorías|Alle Kategorien|Tüm kategoriler|Все категории|全部分类
All languages|كل اللغات|Toutes les langues|Todos los idiomas|Alle Sprachen|Tüm diller|Все языки|全部语言
Top quality|الأعلى جودة|Meilleure qualité|Mejor calidad|Beste Qualität|En kaliteli|Лучшие|质量优先
Longest|الأطول|Les plus longues|Más largas|Längste|En uzun|Самые длинные|最长
Shortest|الأقصر|Les plus courtes|Más cortas|Kürzeste|En kısa|Самые короткие|最短
Show more|عرض المزيد|Voir plus|Ver más|Mehr anzeigen|Daha fazla|Ещё|加载更多
No results.|لا توجد نتائج.|Aucun résultat.|Sin resultados.|Keine Ergebnisse.|Sonuç yok.|Нет результатов.|没有结果。
Loading…|جارٍ التحميل…|Chargement…|Cargando…|Wird geladen…|Yükleniyor…|Загрузка…|加载中…
Could not load|تعذر التحميل|Chargement impossible|No se pudo cargar|Laden fehlgeschlagen|Yüklenemedi|Не удалось загрузить|加载失败
This conversation is not in the current archive.|هذه المحادثة ليست ضمن الأرشيف الحالي.|Cette conversation n'est pas dans l'archive.|Esta conversación no está en el archivo.|Dieses Gespräch ist nicht im Archiv.|Bu sohbet arşivde yok.|Этого диалога нет в архиве.|当前存档中没有此对话。
Saved on this device only.|محفوظة على هذا الجهاز فقط.|Enregistré sur cet appareil.|Guardado solo en este dispositivo.|Nur auf diesem Gerät gespeichert.|Yalnızca bu cihazda.|Только на этом устройстве.|仅保存在本设备。
Tap the heart inside a conversation to keep it here.|اضغط القلب داخل محادثة لتحفظها هنا.|Touchez le cœur pour la garder ici.|Toca el corazón para guardarla aquí.|Tippe auf das Herz, um es hier zu speichern.|Kaydetmek için kalbe dokun.|Нажмите сердце, чтобы сохранить.|点击爱心即可收藏到这里。
User|المستخدم|Utilisateur|Usuario|Nutzer|Kullanıcı|Пользователь|用户
Copy|نسخ|Copier|Copiar|Kopieren|Kopyala|Копировать|复制
Copied|تم النسخ|Copié|Copiado|Kopiert|Kopyalandı|Скопировано|已复制
Download|تنزيل|Télécharger|Descargar|Herunterladen|İndir|Скачать|下载
Preview|معاينة|Aperçu|Vista previa|Vorschau|Önizleme|Просмотр|预览
Sandboxed preview|معاينة معزولة|Aperçu isolé|Vista aislada|Isolierte Vorschau|Yalıtılmış önizleme|Изолированный просмотр|沙盒预览
Favorite|المفضلة|Favori|Favorito|Favorit|Favori|В избранное|收藏
Saved|أضيفت إلى المفضلة|Ajouté|Guardado|Gespeichert|Kaydedildi|Сохранено|已收藏
Removed|أزيلت من المفضلة|Retiré|Eliminado|Entfernt|Kaldırıldı|Удалено|已移除
Export|تصدير|Exporter|Exportar|Exportieren|Dışa aktar|Экспорт|导出
Copy link|نسخ الرابط|Copier le lien|Copiar enlace|Link kopieren|Bağlantıyı kopyala|Скопировать ссылку|复制链接
Share|مشاركة|Partager|Compartir|Teilen|Paylaş|Поделиться|分享
Translate|ترجمة|Traduire|Traducir|Übersetzen|Çevir|Перевести|翻译
Original text|النص الأصلي|Texte original|Texto original|Originaltext|Özgün metin|Оригинал|原文
Translating…|جارٍ الترجمة…|Traduction…|Traduciendo…|Übersetze…|Çevriliyor…|Перевод…|翻译中…
Translation failed|تعذرت الترجمة|Échec de la traduction|Error al traducir|Übersetzung fehlgeschlagen|Çeviri başarısız|Ошибка перевода|翻译失败
Translation sends the text to Google Translate.|الترجمة ترسل النص إلى خدمة ترجمة Google.|La traduction envoie le texte à Google Traduction.|La traducción envía el texto a Google Translate.|Zum Übersetzen geht der Text an Google Translate.|Çeviri, metni Google Çeviri'ye gönderir.|Для перевода текст отправляется в Google Translate.|翻译会将文本发送至 Google 翻译。
Open in app|فتح في التطبيق|Ouvrir dans l'app|Abrir en la app|In App öffnen|Uygulamada aç|Открыть в приложении|在应用中打开
First prompt copied. Paste it there.|نُسخ الأمر الأول، الصقه هناك.|Premier prompt copié, collez-le.|Prompt copiado, pégalo allí.|Prompt kopiert, dort einfügen.|İstem kopyalandı, orada yapıştır.|Запрос скопирован, вставьте его.|已复制首条提示词，请粘贴。
Original source|المصدر الأصلي|Source originale|Fuente original|Originalquelle|Özgün kaynak|Источник|原始来源
Questions|الأسئلة|Questions|Preguntas|Fragen|Sorular|Вопросы|提问
Files|الملفات|Fichiers|Archivos|Dateien|Dosyalar|Файлы|文件
Prompt journey|رحلة الأوامر|Parcours des prompts|Recorrido de prompts|Prompt-Verlauf|İstem yolculuğu|Путь запросов|提示词历程
Show reply|إظهار الرد|Voir la réponse|Ver respuesta|Antwort zeigen|Yanıtı göster|Показать ответ|显示回复
Show full message|عرض الرسالة كاملة|Message complet|Mensaje completo|Ganze Nachricht|Tüm mesaj|Всё сообщение|显示全文
Read aloud|قراءة صوتية|Lire à voix haute|Leer en voz alta|Vorlesen|Sesli oku|Озвучить|朗读
Thinking|التفكير|Réflexion|Razonamiento|Denkprozess|Düşünme|Размышление|思考过程
Sources|المصادر|Sources|Fuentes|Quellen|Kaynaklar|Источники|来源
Previous|السابقة|Précédent|Anterior|Zurück|Önceki|Назад|上一个
Next|التالية|Suivant|Siguiente|Weiter|Sonraki|Далее|下一个
Read-only archive · not affiliated with|أرشيف للقراءة فقط · غير تابع لـ|Archive en lecture seule · sans lien avec|Archivo de solo lectura · sin relación con|Nur-Lese-Archiv · nicht verbunden mit|Salt okunur arşiv · bağlantısı yok:|Архив только для чтения · не связан с|只读存档 · 非官方，与此公司无关：
Conversation list|قائمة المحادثات|Liste des conversations|Lista de chats|Chatliste|Sohbet listesi|Список диалогов|对话列表
Start with one of these|ابدأ بواحدة من هذه|Commencez par ici|Empieza por aquí|Starte hiermit|Bunlardan biriyle başla|Начните с этих|从这些开始
How can this archive help you?|بماذا يفيدك هذا الأرشيف اليوم؟|Comment cette archive peut-elle aider ?|¿En qué te ayuda este archivo?|Wie kann dieses Archiv helfen?|Bu arşiv size nasıl yardımcı olabilir?|Чем поможет этот архив?|这个存档能帮你什么？
No conversations for this model yet.|لا توجد محادثات لهذا النموذج بعد.|Pas encore de conversations.|Aún no hay conversaciones.|Noch keine Gespräche.|Henüz sohbet yok.|Диалогов пока нет.|该模型暂无对话。
Millions more, read directly from the publisher.|ملايين أخرى تُقرأ مباشرة من ناشرها.|Des millions de plus, lus chez l'éditeur.|Millones más, leídos del publicador.|Millionen weitere, direkt vom Herausgeber.|Milyonlarcası doğrudan yayıncıdan.|Миллионы диалогов напрямую от издателя.|直接从发布方读取数百万对话。
These rows are not reviewed. Content is shown as published.|هذه الصفوف غير مراجعة، وتُعرض كما نشرها صاحبها.|Contenu non vérifié, affiché tel que publié.|Sin revisar, se muestra como se publicó.|Ungeprüft, wie veröffentlicht.|İncelenmemiş, yayımlandığı gibi.|Не проверено, показано как есть.|未经审核，按原样显示。
Search millions of conversations…|ابحث في ملايين المحادثات…|Chercher parmi des millions de chats…|Busca en millones de chats…|Millionen Gespräche durchsuchen…|Milyonlarca sohbette ara…|Поиск по миллионам диалогов…|搜索数百万对话…
results|نتيجة|résultats|resultados|Ergebnisse|sonuç|результатов|条结果
Search covers part of this dataset.|البحث يغطي جزءاً من هذه المجموعة.|La recherche couvre une partie du jeu.|La búsqueda cubre parte del conjunto.|Die Suche deckt nur einen Teil ab.|Arama verinin bir kısmını kapsar.|Поиск охватывает часть набора.|搜索仅覆盖部分数据。
Try again|أعد المحاولة|Réessayer|Reintentar|Erneut versuchen|Tekrar dene|Повторить|重试
Search millions in the live library|ابحث في الملايين بالمكتبة الحية|Chercher dans la bibliothèque en direct|Buscar en la biblioteca en vivo|In der Live-Bibliothek suchen|Canlı kütüphanede ara|Искать в живой библиотеке|在在线书库中搜索
Matches the archived text|يطابق النص المؤرشف|Conforme au texte archivé|Coincide con el texto archivado|Stimmt mit dem Archivtext überein|Arşivlenen metinle eşleşiyor|Совпадает с архивным текстом|与存档文本一致
Does not match the archived text|لا يطابق النص المؤرشف|Différent du texte archivé|No coincide con el texto archivado|Weicht vom Archivtext ab|Arşivlenen metinle eşleşmiyor|Не совпадает с архивным текстом|与存档文本不一致
Archive version|إصدار الأرشيف|Version de l’archive|Versión del archivo|Archivversion|Arşiv sürümü|Версия архива|存档版本
Random page|صفحة عشوائية|Page au hasard|Página al azar|Zufallsseite|Rastgele sayfa|Случайная страница|随机页
Page|صفحة|Page|Página|Seite|Sayfa|Страница|页
Open source and non-commercial. Every conversation carries its source and license.|مشروع مفتوح المصدر وغير ربحي. كل محادثة تحمل مصدرها ورخصتها.|Open source, non commercial. Chaque conversation porte sa source et sa licence.|Código abierto y no comercial. Cada chat lleva su fuente y licencia.|Open Source, nicht kommerziell. Jedes Gespräch nennt Quelle und Lizenz.|Açık kaynak, ticari değil. Her sohbette kaynak ve lisans var.|Открытый некоммерческий проект. У каждого диалога есть источник и лицензия.|开源非商业项目，每个对话都注明来源与许可。
Removal request or report (public; no sensitive data)|طلب إزالة أو إبلاغ (علني، لا تكتب بيانات حساسة)|Demande de retrait (publique)|Solicitar retirada (público)|Entfernung melden (öffentlich)|Kaldırma talebi (herkese açık)|Запрос на удаление (публичный)|删除请求（公开）
Source code|الكود المصدري|Code source|Código fuente|Quellcode|Kaynak kodu|Исходный код|源代码
Sources and licenses|المصادر والرخص|Sources et licences|Fuentes y licencias|Quellen und Lizenzen|Kaynaklar ve lisanslar|Источники и лицензии|来源与许可
Conversation of the day|محادثة اليوم|Conversation du jour|Conversación del día|Gespräch des Tages|Günün sohbeti|Разговор дня|今日对话
Collections|مجموعات|Collections|Colecciones|Sammlungen|Koleksiyonlar|Подборки|精选合集
Built with files|مشاريع بملفات|Projets avec fichiers|Proyectos con archivos|Projekte mit Dateien|Dosyalı projeler|Проекты с файлами|带文件的项目
Longest conversations|أطول المحادثات|Conversations les plus longues|Conversaciones más largas|Längste Gespräche|En uzun sohbetler|Самые длинные беседы|最长对话
Open the full conversation|افتح المحادثة كاملة|Ouvrir la conversation complète|Abrir la conversación completa|Ganzes Gespräch öffnen|Sohbetin tamamını aç|Открыть всю беседу|打开完整对话
A galaxy of real conversations with AI|مجرة من المحادثات الحقيقية مع الذكاء الاصطناعي|Une galaxie de vraies conversations avec l’IA|Una galaxia de conversaciones reales con IA|Eine Galaxie echter Gespräche mit KI|Yapay zekâyla gerçek sohbetlerden bir galaksi|Галактика настоящих бесед с ИИ|真实 AI 对话的星系
Gravity|الجاذبية|Gravité|Gravedad|Schwerkraft|Yerçekimi|Гравитация|重力
Orbit|المدار|Orbite|Órbita|Umlaufbahn|Yörünge|Орбита|轨道
Meteor shower|زخة نيازك|Pluie de météores|Lluvia de meteoros|Meteorschauer|Meteor yağmuru|Метеорный дождь|流星雨
Enter the archive|ادخل الأرشيف|Entrer dans l’archive|Entrar al archivo|Zum Archiv|Arşive gir|Войти в архив|进入档案
Throw a model · tap space for a meteor|ارمِ نموذجاً · المس الفضاء لإطلاق نيزك|Lancez un modèle · touchez l’espace pour un météore|Lanza un modelo · toca el espacio para un meteoro|Modell werfen · ins All tippen für einen Meteor|Bir modeli fırlat · meteor için boşluğa dokun|Бросьте модель · коснитесь космоса для метеора|拖动模型 · 点击空白处发射流星
Read the conversation|اقرأ المحادثة|Lire la conversation|Leer la conversación|Gespräch lesen|Sohbeti oku|Читать беседу|阅读对话
Back|رجوع|Retour|Volver|Zurück|Geri|Назад|返回`;
const dict = new Map(TABLE.trim().split("\n").map(line => { const [en, ...rest] = line.split("|"); return [en, rest]; }));

export const uiLang = () => (typeof document === "undefined" ? "en" : document.documentElement.lang || "en");
export function t(en: string): string {
  const i = COLS.indexOf(uiLang());
  return i < 0 ? en : dict.get(en)?.[i] ?? en;
}
export function translatePage(root: ParentNode = document) {
  for (const el of root.querySelectorAll<HTMLElement>("[data-i18n]")) el.textContent = t(el.dataset.i18n!);
  for (const el of root.querySelectorAll<HTMLElement>("[data-i18n-label]")) { el.title = t(el.dataset.i18nLabel!); el.setAttribute("aria-label", el.title); }
}
