const sections = [
  {
    title: 'What is OBE?',
    description:
      'Outcome-Based Education (OBE) is an educational framework that focuses on measuring student performance through clearly defined learning outcomes. Instead of merely tracking hours spent in class, OBE ensures every student achieves specific competencies and skills by the end of a program.',
    icon: (
      <svg className="h-8 w-8 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    title: 'Why OBE Matters',
    description:
      'Accreditation bodies worldwide now require institutions to demonstrate measurable student learning outcomes. OBE helps ensure curriculum alignment, continuous improvement, and transparent evidence of educational quality — benefiting students, faculty, and institutions alike.',
    icon: (
      <svg className="h-8 w-8 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    title: 'How This System Helps',
    description:
      'Our OBE Automation System digitizes the entire outcome-based education workflow. From defining Program Learning Outcomes (PLOs) and Course Learning Outcomes (CLOs), to mapping them, entering assessment marks, and generating attainment reports — everything is automated and easily accessible through role-based dashboards.',
    icon: (
      <svg className="h-8 w-8 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-center text-4xl font-extrabold text-white">About OBE Automation</h1>
        <p className="mb-14 text-center text-blue-300">
          Understanding outcome-based education and how this platform supports it.
        </p>

        <div className="space-y-10">
          {sections.map((section) => (
            <div
              key={section.title}
              className="flex gap-6 rounded-xl border border-blue-800/40 bg-blue-950/50 p-8 shadow-lg backdrop-blur-sm"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-blue-900/60">
                {section.icon}
              </div>
              <div>
                <h2 className="mb-2 text-xl font-bold text-white">{section.title}</h2>
                <p className="leading-relaxed text-blue-200">{section.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
