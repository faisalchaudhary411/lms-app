import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const COURSES = [
  { slug: 'web-basics', title: 'Web Basics: HTML & CSS', cat: ['web-development', 'Web Development', '💻'], level: 'BEGINNER', tags: ['HTML', 'CSS'],
    short: 'Learn how web pages are built, from your first tag to a styled page.',
    lessons: [
      ['What is HTML?', 'HTML is the language that describes the structure of a web page. Elements such as headings, paragraphs and links are written with tags like <h1>, <p> and <a>. A browser reads the tags and draws the page.'],
      ['Styling with CSS', 'CSS controls how elements look: color, spacing, fonts and layout. A rule has a selector and declarations, for example: p { color: blue; }. Use classes to style groups of elements.'],
      ['Layout with Flexbox', 'Flexbox arranges items in a row or column. Set display: flex on the parent, then use justify-content and align-items to position children. It is the easiest way to build responsive rows.'],
    ],
    quiz: [
      ['Which tag creates the largest heading?', ['<h1>', '<h6>', '<p>', '<head>'], 0],
      ['Which language controls colors and spacing?', ['HTML', 'CSS', 'SQL', 'Bash'], 1],
      ['Which property turns on Flexbox?', ['display: flex', 'position: flex', 'flex: none', 'float: flex'], 0],
    ] },
  { slug: 'python-starter', title: 'Python Starter', cat: ['programming', 'Programming', '🐍'], level: 'BEGINNER', tags: ['Python'],
    short: 'Variables, loops and functions in plain Python.',
    lessons: [
      ['Variables and types', 'A variable stores a value: name = "Ali", age = 20. Python has numbers (int, float), text (str) and booleans (True, False). Use print() to show a value.'],
      ['Loops and conditions', 'Use if / elif / else to choose a path. Use for item in list to repeat work for each item, and while to repeat until a condition changes.'],
      ['Functions', 'A function groups steps under a name: def add(a, b): return a + b. Call it with add(2, 3). Functions make code reusable and easier to test.'],
    ],
    quiz: [
      ['Which keyword defines a function?', ['func', 'def', 'function', 'lambda only'], 1],
      ['What does print("hi") do?', ['Shows hi', 'Deletes hi', 'Saves hi', 'Nothing'], 0],
      ['Which loop repeats for each item in a list?', ['for', 'if', 'def', 'try'], 0],
    ] },
  { slug: 'study-skills', title: 'Study Skills That Work', cat: ['personal-development', 'Personal Development', '🎯'], level: 'ALL_LEVELS', tags: ['Learning'],
    short: 'Simple, proven habits for learning faster and remembering more.',
    lessons: [
      ['Active recall', 'Instead of rereading, close the book and try to remember. Testing yourself strengthens memory far more than passive review.'],
      ['Spaced repetition', 'Review material at growing intervals: a day later, three days later, a week later. Spacing beats cramming for long-term memory.'],
      ['Focused sessions', 'Work in short blocks of about 25 minutes with a single task, then rest for 5. Remove your phone from reach while you study.'],
    ],
    quiz: [
      ['Which method is better for memory?', ['Rereading only', 'Active recall', 'Highlighting only', 'Skipping sleep'], 1],
      ['Spaced repetition means reviewing...', ['Only once', 'At growing intervals', 'All night before the exam', 'Never'], 1],
      ['A common focus block is about...', ['25 minutes', '8 hours', '2 minutes', '5 days'], 0],
    ] },
];

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin only. Log in as admin first.' }, { status: 403 });
  }
  const userId = session.user.id;
  const profile = await prisma.instructorProfile.upsert({ where: { userId }, update: {}, create: { userId } });
  const created: string[] = [];
  for (const c of COURSES) {
    if (await prisma.course.findUnique({ where: { slug: c.slug } })) continue;
    const category = await prisma.category.upsert({
      where: { slug: c.cat[0] }, update: {}, create: { slug: c.cat[0], name: c.cat[1], icon: c.cat[2] },
    });
    const course = await prisma.course.create({
      data: {
        title: c.title, slug: c.slug, description: c.short, shortDescription: c.short,
        isFree: true, price: 0, status: 'PUBLISHED', level: c.level as any, tags: c.tags,
        totalLessons: c.lessons.length, durationMinutes: c.lessons.length * 10,
        outcomes: c.lessons.map((l) => l[0]), publishedAt: new Date(),
        categoryId: category.id, instructorId: profile.id,
      },
    });
    const section = await prisma.section.create({ data: { courseId: course.id, title: 'Lessons', order: 0 } });
    let last = '';
    for (let i = 0; i < c.lessons.length; i++) {
      const l = await prisma.lesson.create({
        data: { sectionId: section.id, title: c.lessons[i][0], content: c.lessons[i][1], type: 'READING', order: i, isPreview: i === 0 },
      });
      last = l.id;
    }
    const quiz = await prisma.quiz.create({ data: { lessonId: last, title: `${c.title} quiz`, passingScore: 60, maxAttempts: 10 } });
    for (let i = 0; i < c.quiz.length; i++) {
      const [text, opts, correct] = c.quiz[i] as [string, string[], number];
      const q = await prisma.question.create({ data: { quizId: quiz.id, text, order: i, correctAnswer: 'x' } });
      let correctId = '';
      for (let j = 0; j < opts.length; j++) {
        const o = await prisma.questionOption.create({ data: { questionId: q.id, text: opts[j], isCorrect: j === correct } });
        if (j === correct) correctId = o.id;
      }
      await prisma.question.update({ where: { id: q.id }, data: { correctAnswer: correctId } });
    }
    created.push(c.title);
  }
  return NextResponse.json({ ok: true, created, note: created.length ? 'Starter courses added.' : 'Already seeded.' });
}
