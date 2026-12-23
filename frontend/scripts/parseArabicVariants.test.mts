import { splitArabicVariants } from '../src/lib/utils/parseArabicVariants.ts'

type Case = { input: unknown; expected: string[] }

const cases: Case[] = [
  { input: 'بُرَادة. تخفيف', expected: ['برادة', 'تخفيف'] },
  { input: 'حَكِّ. سَحْج', expected: ['حك', 'سحج'] },
  { input: 'التحول الكيميائي الحيوي.', expected: ['التحول الكيميائي الحيوي'] },
  { input: 'أتُوماتي. تلقائي. آلي', expected: ['أتوماتي', 'تلقائي', 'آلي'] },
  {
    input: 'جامع - طارح ، جمعة - طارحة.',
    expected: ['جامع', 'طارح', 'جمعة', 'طارحة'],
  },
  { input: 'إ.ع.م', expected: ['إ.ع.م'] },
  {
    input: '1. بادئة معناها | 2. بادئة معناها',
    expected: ['بادئة معناها'],
  },
  {
    input:
      '1. «أ» قُدْرَة؛ مقدرة. «ب» براعة؛ مهارة | 2. «أ» موهبة طبيعية. «ب» مهارة مكتسَبة.',
    expected: [
      'قدرة',
      'مقدرة',
      'براعة',
      'مهارة',
      'موهبة طبيعية',
      'مهارة مكتسبة',
    ],
  },
  {
    input: '1. يَخْطَف؛ يختطف [امرأةً] | 2. يُبْعِد؛ يُبْعِد عن المحور (فس).',
    expected: ['يخطف', 'يختطف امرأة', 'يبعد', 'يبعد عن المحور'],
  },
  { input: 'تَسَارُع (عجلة)', expected: ['تسارع'] },
  { input: 'نطاق .امارات', expected: ['نطاق', 'امارات'] },
  { input: '1.  | 2.  | 3.', expected: [] },
  { input: '1- تَضْمِيد. 2- ضِمَاد', expected: ['تضميد', 'ضماد'] },
  { input: 'بوابة «و»', expected: ['بوابة و'] },
  { input: 'عنصر «و» المنطقي', expected: ['عنصر و المنطقي'] },
  { input: 'النماذج الأولية', expected: ['النماذج الأولية'] },
  { input: 'عقدة أوديب', expected: ['عقدة أوديب'] },
  { input: 'عرفان :: شكر', expected: ['عرفان', 'شكر'] },
  { input: 'بِتة :: ثنائية :: ذرة', expected: ['بتة', 'ثنائية', 'ذرة'] },
  { input: 'شُعبة ، أو مفتاح', expected: ['شعبة', 'مفتاح'] },
  {
    input: '1. الأَفْسِنتين (را. | 2. أوراق الأَفْسِنتين المجفَّفة (صي).',
    expected: ['الأفسنتين', 'أوراق الأفسنتين المجففة'],
  },
  { input: null, expected: [] },
  { input: undefined, expected: [] },
  { input: 123, expected: [] },
  { input: 'مَدار (الجدي او السرطان)', expected: ['مدار'] },
  { input: 'بوابة «أو»', expected: ['بوابة أو'] },
  { input: 'عملية «أو» الشاملة', expected: ['عملية أو الشاملة'] },
  { input: 'بوابة «و - أو»', expected: ['بوابة و - أو'] },
  {
    input: '2. «أ», فرقة «جاز» أو رقص صغيرة.',
    expected: ['فرقة جاز', 'رقص صغيرة'],
  },
  { input: 'أو', expected: ['أو'] },
  { input: 'و', expected: ['و'] },
  { input: 'بوابة «لا - و»', expected: ['بوابة لا - و'] },
  { input: 'ظاهِرةُ «غُودن - پول»', expected: ['ظاهرة غودن - پول'] },
  { input: 'بوابة «أو» المقصورة', expected: ['بوابة أو المقصورة'] },
  {
    input: '1. «أ» ثقيل. «ب» عسير. «هـ» غير مستجيب. «و» خامد. «لـ» حقيقيّ',
    expected: ['ثقيل', 'عسير', 'غير مستجيب', 'خامد', 'حقيقي'],
  },
  { input: 'أهداب («ت» و«ح» و«نب»).', expected: ['أهداب'] },
  {
    input: '2. «أ» تسليم… «د» «توزيعة» رسائل',
    expected: ['تسليم', 'توزيعة رسائل'],
  },
  {
    input: 'موضوع«طيب»/ موضوع«سيىء»',
    expected: ['موضوع طيب', 'موضوع سيىء'],
  },
  {
    input: '2. «أ» تسليم. «ب» «تسليمة» بضائع',
    expected: ['تسليم', 'تسليمة بضائع'],
  },
  {
    input: '3. .أ» عند مؤخَّر السفينة. .ب» نحو مؤخَّر السفينة.',
    expected: ['عند مؤخر السفينة', 'نحو مؤخر السفينة'],
  },
  { input: 'كلمة…كلمة', expected: ['كلمة كلمة'] },
]

function show(value: unknown): string {
  return value === undefined ? 'undefined' : JSON.stringify(value)
}

let failures = 0

cases.forEach(({ input, expected }, index) => {
  const actual = splitArabicVariants(input as string)
  const ok =
    actual.length === expected.length &&
    actual.every((value, i) => value === expected[i])

  if (ok) {
    console.log(`PASS #${index + 1}: ${show(input)}`)
  } else {
    failures += 1
    console.log(`FAIL #${index + 1}: ${show(input)}`)
    console.log(`  expected: ${show(expected)}`)
    console.log(`  actual:   ${show(actual)}`)
  }
})

console.log(`\n${cases.length - failures}/${cases.length} passed`)

if (failures > 0) {
  process.exit(1)
}
