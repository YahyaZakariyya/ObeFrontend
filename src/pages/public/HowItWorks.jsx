const steps = [
  {
    number: 1,
    title: 'Define PLOs for Programs',
    description:
      'Program administrators define Program Learning Outcomes (PLOs) that describe the high-level competencies graduates should achieve.',
  },
  {
    number: 2,
    title: 'Define CLOs for Courses',
    description:
      'Faculty members define Course Learning Outcomes (CLOs) for each course, describing specific knowledge and skills students will gain.',
  },
  {
    number: 3,
    title: 'Map CLOs to PLOs',
    description:
      'Create mappings between CLOs and PLOs with appropriate weightages to establish how each course contributes to program-level outcomes.',
  },
  {
    number: 4,
    title: 'Create Assessments with CLO-Mapped Questions',
    description:
      'Faculty create assessments (quizzes, assignments, midterms, finals) and map each question to one or more CLOs for precise tracking.',
  },
  {
    number: 5,
    title: 'Enter Marks',
    description:
      'Faculty enter student marks per question through an intuitive marks-entry matrix. The system automatically tracks CLO-level performance.',
  },
  {
    number: 6,
    title: 'View Attainment Results',
    description:
      'View both traditional result breakdowns and OBE-based CLO attainment reports with visual charts showing how well outcomes are being met.',
  },
];

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-center text-4xl font-extrabold text-white">How It Works</h1>
        <p className="mb-14 text-center text-blue-300">
          A step-by-step guide to the OBE Automation workflow.
        </p>

        <div className="relative space-y-8">
          {/* Connecting line */}
          <div className="absolute left-8 top-0 hidden h-full w-0.5 bg-blue-800/50 sm:block" />

          {steps.map((step) => (
            <div key={step.number} className="relative flex gap-6">
              {/* Step number circle */}
              <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-blue-500 bg-blue-900 text-xl font-bold text-white shadow-lg">
                {step.number}
              </div>

              {/* Step card */}
              <div className="flex-1 rounded-xl border border-blue-800/40 bg-blue-950/50 p-6 shadow-lg backdrop-blur-sm">
                <h3 className="mb-2 text-lg font-semibold text-white">{step.title}</h3>
                <p className="text-sm leading-relaxed text-blue-200">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
