import Hero from '../../elems/hero.jsx';
import Reveal from '../../elems/reveal.jsx';
import PageMeta from '../../elems/pagemeta.jsx';
import { Section, SectionHead, FeatureGrid, CTA, Index } from '../../elems/section.jsx';
import { HomeReveal, Manifesto } from '../../elems/scenes.jsx';
import { Link } from 'react-router-dom';
import { price, marketsShort } from '../../data/site.js';

function HomeEn() {
  return (
    <>
      <PageMeta route="/en/home" />

      <Hero
        eyebrow="Maxi AI Development · London"
        title={<>Software and <em>AI infrastructure</em>, built with the patience of a tradition.</>}
        lead="We design and build the systems modern businesses run on: secure websites, IT infrastructure, and a private AI brain that knows your business and acts on it. We're based in London and work with clients wherever they are."
        actions={{
          primary: { to: '/en/contact-us', label: 'Talk to us' },
          secondary: { to: '/en/services#pricing', label: 'or see what we charge' },
        }}
        meta={[
          { label: 'Founded', value: '2024 · London' },
          { label: 'Working in', value: marketsShort },
        ]}
        visual="homeHero"
      />

      {/* Two-tier overview */}
      <Section>
        <SectionHead
          eyebrow="The Practice"
          title="Two disciplines, one workshop."
          lead="We run a small studio that does one thing well in two registers: dependable infrastructure for established businesses, and a private AI brain that turns everything a business knows into something it can use."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-stone border border-stone">
          <Reveal variant="up" className="bg-paper p-7 md:p-12 lift">
            <Index n="Tier 01" />
            <h3 className="font-display font-semibold text-[26px] md:text-[32px] mt-6 mb-5 leading-tight">
              Your on-demand tech department.
            </h3>
            <p className="font-prose text-[17px] md:text-[18px] text-ink-soft leading-relaxed mb-8">
              Secure websites, cybersecurity frameworks, IT infrastructure, bespoke software. Every engagement runs through a single dedicated engineer: one point of contact, end to end. Retainers from {price.retainer} a month. The kind of relationship that lasts a decade.
            </p>
            <Link to="/en/services" className="btn-ghost">
              See the services <span className="font-mono">→</span>
            </Link>
          </Reveal>

          <Reveal variant="up" delay={150} className="bg-paper p-7 md:p-12 lift">
            <Index n="Tier 02" />
            <h3 className="font-display font-semibold text-[26px] md:text-[32px] mt-6 mb-5 leading-tight">
              Your company's own AI brain.
            </h3>
            <p className="font-prose text-[17px] md:text-[18px] text-ink-soft leading-relaxed mb-8">
              A private AI wired into your email, documents and systems. It knows how the business runs, answers anyone on the team with sources, and does the work it's trusted with. It learns as you go.
            </p>
            <Link to="/en/ai-brain" className="btn-ghost">
              Meet the brain <span className="font-mono">→</span>
            </Link>
          </Reveal>
        </div>
      </Section>

      {/* The window that opens: the editor typing itself */}
      <HomeReveal />

      {/* What we believe */}
      <Section dark>
        <SectionHead
          dark
          eyebrow="What we believe"
          title="Built to last."
        />
        <div className="mb-20 max-w-[1000px]">
          <Manifesto text="The technology industry has spent fifteen years optimising for the launch tweet. We optimise for the third year of a client relationship: when nothing's exciting, everything works, and the bills get paid on time." />
        </div>

        <FeatureGrid
          dark
          columns={3}
          items={[
            {
              title: 'Precision over flourish',
              body: 'Every decision is reversible, documented and explained. Software someone else can read in five years, including us.',
            },
            {
              title: 'Funded by our own work',
              body: 'We build on what our services earn. That discipline finds its way into how we treat the work we do for you.',
            },
            {
              title: 'One dedicated engineer',
              body: 'You speak to the person writing your code, so the path from a question to an answer is as short as it can be.',
            },
          ]}
        />
      </Section>

      <CTA
        eyebrow="Begin"
        title="A short conversation is the fastest way to find out if we fit."
        body="Tell us what you're building, and we'll tell you honestly whether we're the right studio for it."
        secondary={{ to: '/en/services#pricing', label: 'or see what we charge' }}
      />
    </>
  );
}

export default HomeEn;
