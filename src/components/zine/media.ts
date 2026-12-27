/**
 * Media of the Summer Zine page: real camp photos and the two real vertical videos.
 * Alt texts and short labels are the ones already approved on the live page; nothing
 * here is invented. Slots of the kit manifest that have no real file yet are simply
 * absent (see claude/croatia-redesign.md in the Claude project).
 */
import m1 from "@/assets/photos/moments-m1-sunset-girls.webp";
import m2 from "@/assets/photos/moments-m2-sea-joy.webp";
import m3 from "@/assets/photos/moments-m3-mentor-hug.webp";
import m4 from "@/assets/photos/moments-m4-kayak-group.webp";
import m5 from "@/assets/photos/moments-m5-team-huddle.webp";
import m6 from "@/assets/photos/moments-m6-ducks.webp";
import m7 from "@/assets/photos/moments-m7-duck-selfie.webp";
import m8 from "@/assets/photos/moments-m8-dinner-selfie.webp";
import m9 from "@/assets/photos/spare-sup-group.webp";
import actKayak from "@/assets/photos/act-kayak-kids.webp";
import actReflection from "@/assets/photos/act-reflection.webp";
import actArchery from "@/assets/photos/act-archery.webp";
import actPaddle from "@/assets/photos/act-paddleboard.webp";
import actRope from "@/assets/photos/activity-rope-bridge.webp";
import actClimb from "@/assets/photos/activity-climbing-wall.webp";
import actCrafts from "@/assets/photos/activity-crafts-kids.webp";
import actGolf from "@/assets/photos/spare-minigolf.webp";
import ageTable from "@/assets/photos/team-mentor-table.webp";
import ageKayak from "@/assets/photos/act-kayak.webp";
import dayMorning from "@/assets/photos/day-morning-sea.webp";
import dayNoon from "@/assets/photos/day-noon-beach.webp";
import dayEvening from "@/assets/photos/day-evening-gathering.webp";
import pineFeatured from "@/assets/photos/pine-featured-bungalow-sea.webp";
import pine01 from "@/assets/photos/pine-01-bungalow-interior.webp";
import pine02 from "@/assets/photos/pine-02-bungalow-interior.webp";
import pine03 from "@/assets/photos/pine-03-bungalow-exterior.webp";
import pine04 from "@/assets/photos/pine-04-bungalow-exterior.webp";
import pine05 from "@/assets/photos/pine-05-sanitary.webp";
import pine06 from "@/assets/photos/pine-06-sanitary-kids.webp";
import pine07 from "@/assets/photos/pine-07-food.webp";
import pine08 from "@/assets/photos/pine-08-dining.webp";
import pine09 from "@/assets/photos/pine-09-aerial-bay.webp";
import pineCourts from "@/assets/photos/spare-aerial-courts.webp";
import pineHut from "@/assets/photos/spare-branded-hut.webp";
import safetyTeam from "@/assets/photos/safety-team-alt.webp";

export type Media = {
  id: string;
  type: "photo" | "reel";
  /** Image file, or the video file for a reel. */
  src: string;
  /** Poster frame of a reel. */
  poster?: string;
  w: number;
  h: number;
  alt: string;
  /** Short handwritten caption on the polaroid chin. */
  caption: string;
  cat?: string;
  /** "0:12" for reels. */
  duration?: string;
};

const BASE = import.meta.env.BASE_URL;

const REEL_WALK: Media = {
  id: "moments-sea",
  type: "reel",
  src: `${BASE}video/moments-test.mp4`,
  poster: `${BASE}video/moments-test.webp`,
  w: 540,
  h: 960,
  alt: "Відео: прогулянка табором",
  caption: "Прогулянка табором",
  cat: "vibe",
  duration: "0:12",
};
const REEL_CAMP: Media = {
  id: "croatia-gallery",
  type: "reel",
  src: `${BASE}video/croatia-gallery.mp4`,
  poster: `${BASE}video/croatia-gallery-poster.jpg`,
  w: 720,
  h: 1280,
  alt: "Відео з табору Point Camp у Хорватії",
  caption: "Відео з табору",
  cat: "sea",
  duration: "0:15",
};

export const HERO_REEL = REEL_CAMP;

export const MOMENTS: Media[] = [
  REEL_CAMP,
  {
    id: "m1",
    type: "photo",
    src: m1,
    w: 560,
    h: 700,
    cat: "vibe",
    caption: "Вайб",
    alt: "Дівчата-підлітки корчать кумедні гримаси біля моря на заході сонця, одна з них тримає жовту гумову качечку",
  },
  {
    id: "m4",
    type: "photo",
    src: m4,
    w: 1100,
    h: 825,
    cat: "activities",
    caption: "Активності",
    alt: "Підлітки сидять на березі біля каяків і на них, над морем хмарне небо",
  },
  {
    id: "m2",
    type: "photo",
    src: m2,
    w: 560,
    h: 560,
    cat: "sea",
    caption: "Море",
    alt: "Діти з піднятими руками радісно плещуться в прозорій бірюзовій воді",
  },
  {
    id: "m3",
    type: "photo",
    src: m3,
    w: 560,
    h: 560,
    cat: "vibe",
    caption: "Підтримка",
    alt: "Високий хлопець обіймає маленьку дитину, що повисла в нього на спині",
  },
  REEL_WALK,
  {
    id: "m6",
    type: "photo",
    src: m6,
    w: 560,
    h: 560,
    cat: "vibe",
    caption: "Фан",
    alt: "Двоє усміхнених хлопчиків тримають на головах гумові качечки в сосновому лісі",
  },
  {
    id: "m7",
    type: "photo",
    src: m7,
    w: 1100,
    h: 825,
    cat: "sea",
    caption: "Пляж",
    alt: "Селфі двох усміхнених дівчат і хлопця з рожевою гумовою качкою, позаду море й вкритий лісом берег",
  },
  {
    id: "m9",
    type: "photo",
    src: m9,
    w: 560,
    h: 700,
    cat: "activities",
    caption: "SUPs",
    alt: "Група у помаранчевих рятувальних жилетах стоїть із сап-бордами біля очеретяного бунгало на березі",
  },
  {
    id: "m5",
    type: "photo",
    src: m5,
    w: 560,
    h: 560,
    cat: "activities",
    caption: "Пригода",
    alt: "Діти й дорослі стоять тісним колом у світлому приміщенні, поклавши руки докупи",
  },
  {
    id: "m8",
    type: "photo",
    src: m8,
    w: 560,
    h: 560,
    cat: "vibe",
    caption: "Ми",
    alt: "Підлітки й дорослі збилися за столом у їдальні, щоб сфотографуватися разом, на столі тарілки з їжею",
  },
];

export const MOMENT_FILTERS = [
  { id: "all", label: "Усі" },
  { id: "reel", label: "Відео" },
  { id: "sea", label: "Море" },
  { id: "activities", label: "Активності" },
  { id: "vibe", label: "Вайб" },
] as const;

/** Contact-sheet frames: `activity` is the exact chip label it belongs to. */
export const FILM: (Media & { activity: string })[] = [
  {
    id: "f-kayak",
    activity: "Каякінг",
    cat: "sea",
    type: "photo",
    src: actKayak,
    w: 560,
    h: 560,
    caption: "Каякінг",
    alt: "Молодші учасниці веслують на каяках у рятувальних жилетах",
  },
  {
    id: "f-sup",
    activity: "Педдлбординг",
    cat: "sea",
    type: "photo",
    src: actPaddle,
    w: 560,
    h: 560,
    caption: "Педдлбординг",
    alt: "Підлітки із сап-веслами на причалі біля моря",
  },
  {
    id: "f-archery",
    activity: "Стрільба з лука",
    cat: "sport",
    type: "photo",
    src: actArchery,
    w: 560,
    h: 560,
    caption: "Стрільба з лука",
    alt: "Дівчина стріляє з лука на занятті в таборі",
  },
  {
    id: "f-rope",
    activity: "Мотузковий парк",
    cat: "sport",
    type: "photo",
    src: actRope,
    w: 900,
    h: 1200,
    caption: "Мотузковий парк",
    alt: "Дівчинка в шоломі балансує на дерев'яній балці мотузкового парку серед сосен, тримаючись за канати",
  },
  {
    id: "f-climb",
    activity: "Скелелазіння",
    cat: "sport",
    type: "photo",
    src: actClimb,
    w: 900,
    h: 1200,
    caption: "Скелелазіння",
    alt: "Хлопці біжать повз стінку для скелелазіння серед сосен",
  },
  {
    id: "f-golf",
    activity: "Міні-гольф",
    cat: "sport",
    type: "photo",
    src: actGolf,
    w: 560,
    h: 560,
    caption: "Міні-гольф",
    alt: "Учасники грають у міні-гольф на майданчику біля моря",
  },
  {
    id: "f-crafts",
    activity: "Арт&крафт",
    cat: "creative",
    type: "photo",
    src: actCrafts,
    w: 900,
    h: 1200,
    caption: "Арт&крафт",
    alt: "Діти за столом із кольоровим папером на творчій майстерні",
  },
  {
    id: "f-reflection",
    activity: "Групові рефлексії",
    cat: "soft",
    type: "photo",
    src: actReflection,
    w: 560,
    h: 560,
    caption: "Групові рефлексії",
    alt: "Вечірнє коло рефлексії — підлітки тримаються за руки",
  },
];

export const AGE_PHOTOS: Record<string, Media> = {
  "8–11": {
    id: "age-8",
    type: "photo",
    src: actRope,
    w: 900,
    h: 1200,
    caption: "8–11",
    alt: "Дівчинка в шоломі балансує на дерев'яній балці мотузкового парку серед сосен, тримаючись за канати",
  },
  "12–14": {
    id: "age-12",
    type: "photo",
    src: ageTable,
    w: 900,
    h: 1200,
    caption: "12–14",
    alt: "Двоє хлопців сміються над спільним завданням за столом, а вожата нахилилася до них допомогти",
  },
  "15–17": {
    id: "age-15",
    type: "photo",
    src: ageKayak,
    w: 560,
    h: 560,
    caption: "15–17",
    alt: "Компанія підлітків у помаранчевих рятувальних жилетах на спільному каяку, на тлі моря й соснового берега",
  },
};

export const DAY_PHOTOS: Record<string, Media> = {
  morning: {
    id: "day-m",
    type: "photo",
    src: dayMorning,
    w: 2000,
    h: 857,
    caption: "Ранок",
    alt: "Ранок біля моря в таборі Point Camp, Хорватія",
  },
  noon: {
    id: "day-n",
    type: "photo",
    src: dayNoon,
    w: 2000,
    h: 857,
    caption: "Полудень",
    alt: "Денний відпочинок на пляжі Адріатики в таборі",
  },
  evening: {
    id: "day-e",
    type: "photo",
    src: dayEvening,
    w: 2000,
    h: 857,
    caption: "Вечір",
    alt: "Вечірнє зібрання табору біля моря на заході сонця",
  },
};

export const RESORT_ZONES = [
  { id: "all", label: "Усі" },
  { id: "bungalow", label: "Бунгало" },
  { id: "beach", label: "Пляж і море" },
  { id: "food", label: "Їдальня" },
  { id: "sanblocks", label: "Санблоки" },
] as const;

export const RESORT: Media[] = [
  {
    id: "r-featured",
    cat: "bungalow",
    type: "photo",
    src: pineFeatured,
    w: 1280,
    h: 853,
    caption: "Бунгало біля моря",
    alt: "Бунгало Pine Beach серед сосен біля Адріатичного моря",
  },
  {
    id: "r-in1",
    cat: "bungalow",
    type: "photo",
    src: pine01,
    w: 1024,
    h: 683,
    caption: "Усередині",
    alt: "Інтер'єр бунгало — спальні місця з москітною сіткою",
  },
  {
    id: "r-bay",
    cat: "beach",
    type: "photo",
    src: pine09,
    w: 1024,
    h: 682,
    caption: "Бухта з висоти",
    alt: "Бухта Pine Beach з висоти — місце проведення табору",
  },
  {
    id: "r-food",
    cat: "food",
    type: "photo",
    src: pine07,
    w: 1024,
    h: 683,
    caption: "Шведський стіл",
    alt: "Шведський стіл — свіжі салати та страви середземноморської кухні",
  },
  {
    id: "r-ext",
    cat: "bungalow",
    type: "photo",
    src: pine03,
    w: 1024,
    h: 683,
    caption: "Серед сосен",
    alt: "Очеретяне бунгало у золотому світлі серед сосон",
  },
  {
    id: "r-san",
    cat: "sanblocks",
    type: "photo",
    src: pine05,
    w: 1024,
    h: 682,
    caption: "Санітарний блок",
    alt: "Сучасний санітарний блок просто неба в Pine Beach",
  },
  {
    id: "r-courts",
    cat: "beach",
    type: "photo",
    src: pineCourts,
    w: 1024,
    h: 683,
    caption: "Корти й бухта",
    alt: "Вигляд з висоти: спортивні корти й бухта резорту Pine Beach",
  },
  {
    id: "r-dining",
    cat: "food",
    type: "photo",
    src: pine08,
    w: 1024,
    h: 683,
    caption: "Їдальня",
    alt: "Простора їдальня табору під навісом серед дерев",
  },
  {
    id: "r-in2",
    cat: "bungalow",
    type: "photo",
    src: pine04,
    w: 1400,
    h: 933,
    caption: "Ліжка й сітки",
    alt: "Просторий інтер'єр бунгало — ліжка з москітними сітками",
  },
  {
    id: "r-san2",
    cat: "sanblocks",
    type: "photo",
    src: pine06,
    w: 1024,
    h: 682,
    caption: "Санвузол",
    alt: "Чистий санвузол із кольоровою плиткою, зручний для дітей",
  },
  {
    id: "r-hut",
    cat: "beach",
    type: "photo",
    src: pineHut,
    w: 560,
    h: 700,
    caption: "Pine Beach",
    alt: "Брендований будиночок Pine Beach серед сосон",
  },
  {
    id: "r-ext2",
    cat: "bungalow",
    type: "photo",
    src: pine02,
    w: 1400,
    h: 933,
    caption: "Бунгало",
    alt: "Очеретяне бунгало з солом'яним дахом серед сосен біля пляжу",
  },
];

export const SAFETY_PHOTO: Media = {
  id: "safety",
  type: "photo",
  src: safetyTeam,
  w: 1344,
  h: 896,
  caption: "Команда",
  alt: "Вожата з бейджем «team» проводить заняття з молодшими дітьми — догляд і присмотр у таборі",
};
