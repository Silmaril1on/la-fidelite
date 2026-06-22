import CardContainer from "@/app/[locale]/components/containers/CardContainer";

export default function SupportPageContent({ page }) {
  return (
    <section className="page-container bg-cream">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-8 lg:py-12">
        <CardContainer className="p-6 md:p-9">
          <p className="text-xs font-black uppercase text-gold">
            {page.eyebrow}
          </p>
          <h1 className="mt-3 text-4xl font-black leading-tight text-cream md:text-5xl">
            {page.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-chino">
            {page.intro}
          </p>
        </CardContainer>

        <div className="grid gap-4">
          {page.sections.map((section, index) => (
            <article
              key={section.title}
              className="rounded-md border border-primary-bg/15 bg-white p-5 text-chocolate shadow-[0_12px_28px_rgba(32,20,5,0.08)]"
            >
              <div className="flex items-start gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-primary-bg text-sm font-black text-gold">
                  {index + 1}
                </span>
                <div>
                  <h2 className="text-xl font-black">{section.title}</h2>
                  <p className="mt-2 text-sm leading-7 text-chocolate/70">
                    {section.body}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
