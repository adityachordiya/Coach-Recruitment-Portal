import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../lib/AuthContext';
import Icon from '../components/Icon';

const SECTIONS = [
  { id: 'about',      label: 'About Ascend' },
  { id: 'programs',   label: 'Every Camp Counts' },
  { id: 'different',  label: 'What Makes Us Different' },
  { id: 'strategy',   label: 'Recruiting Strategy' },
  { id: 'scripts',    label: 'Talking Points' },
  { id: 'objections', label: 'Handling Objections' },
  { id: 'messages',   label: 'Core Messages' },
  { id: 'pricing',    label: 'Pricing' },
  { id: 'financial',  label: 'Financial Aid' },
  { id: 'safety',     label: 'Safety' },
  { id: 'logistics',  label: 'Logistics & Policies' },
  { id: 'faq',        label: 'FAQ' },
];

const CALENDLY = 'https://calendly.com/ascend-info/info-call';

// What coaches hear most, and what to say. Aditya's calls (2026-12-18): no
// prices and no cheaper options; cost goes to Ascend for financial aid.
const OBJECTIONS = [
  { heard: 'It\'s too expensive.', say: 'Don\'t quote prices or point them to a cheaper option. Tell them Ascend gives out a ton of financial aid to students who need it and will do whatever it can to get them to camp, then have the family reach out to us directly: we\'re happy to talk. Your code still saves them $50. Never quote an aid amount yourself.' },
  { heard: 'I\'m new. I\'m not good enough yet.', say: 'Ascend places every student in a lab that fits their level, from first speech to national circuit, and every student works with every coach. There is a Novice track at both California and Florida. Many of the most improved campers started with little experience.' },
  { heard: 'California is too far.', say: 'Over 60% of Ascend California students come from outside California. Sacramento (SMF) has direct flights from dozens of cities, and Ascend offers a shuttle service from the airport. East Coast families can do Ascend Florida at Lynn University, June 25 to July 9.' },
  { heard: 'Is it safe? Who watches the kids?', say: 'Students are supervised around the clock with nightly room checks, have 24/7 access to a medical authority alongside the university\'s public safety department, and all staff are background checked. Offer the parent a call with Ascend for anything more specific.' },
  { heard: 'We have a conflict this summer.', say: 'The 1-week options run July 11 to 18, so half the summer stays free. If plans change after registering, families can defer to the next summer by May 31 (there are no refunds), which takes the risk out of registering early.' },
  { heard: 'My parents need to be convinced.', say: 'Use the parent talking points below, or have the family book a quick call with the Ascend team (https://calendly.com/ascend-info/info-call). Parents decide, and a call answers their questions better than a forwarded text.' },
];

export default function Resources() {
  const { user } = useAuth();
  const code = user?.referral_code || 'YOURNAME50';
  const [active, setActive] = useState('about');

  // Ticks "Read the playbook" on the dashboard's getting-started list.
  useEffect(() => {
    try { localStorage.setItem('playbook_opened', '1'); } catch { /* private mode */ }
  }, []);

  function scrollTo(id) {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <Layout>
      <div className="mb-6">
        <p className="eyebrow text-crimson">Playbook</p>
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight mt-1">Recruiting playbook</h1>
        <p className="text-ink-muted text-sm mt-1">Ascend California 2027 · Everything you need to recruit successfully.</p>
      </div>

      {/* Referral Code Banner */}
      <div className="relative overflow-hidden bg-ink rounded-lg p-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 border-t-[3px] border-crimson">
        <div>
          <div className="relative">
          <p className="text-white/50 text-[11px] font-semibold uppercase tracking-[0.1em] mb-1">Your referral code</p>
          <p className="text-white text-3xl font-bold font-mono tracking-[0.14em]">{code}</p>
          <p className="text-white/65 text-sm mt-1">Share this with every student you recruit. They get $50 off, you get full credit.</p>
          </div>
        </div>
        <ul className="relative flex flex-col gap-1.5 text-sm text-white/80 shrink-0">
          {['Students save $50 at registration', 'You get credit even if leadership closes', 'No code means no credit, so always share it'].map((t) => (
            <li key={t} className="flex items-center gap-2"><Icon name="check" className="w-3.5 h-3.5 text-crimson-light shrink-0" />{t}</li>
          ))}
        </ul>
      </div>

      <div className="flex gap-8 items-start">
        {/* Sticky sidebar nav */}
        <aside className="hidden lg:block w-48 shrink-0 sticky top-20">
          <nav className="flex flex-col gap-0.5">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  active === s.id
                    ? 'bg-white text-ink font-semibold shadow-card border-l-2 border-crimson rounded-l-none'
                    : 'text-ink-muted hover:text-ink hover:bg-white/70'
                }`}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-10">

          {/* About */}
          <Section id="about" title="About Ascend California">
            <p className="text-gray-600 leading-relaxed">
              Ascend California is the largest Congressional Debate camp in the country. Every single winner
              of the Tournament of Champions in Congressional Debate this decade has been part of Team Ascend.
              No other camp comes close to this level of success, and that track record is your single most
              powerful recruiting tool.
            </p>
            <p className="text-gray-600 leading-relaxed mt-3">
              It's also a ton of fun. Outside of rounds, campers play flag football and basketball, make slime, do
              karaoke and Just Dance, have a water balloon fight and a swim day, and so much more. Students come back
              because they loved it, not just because they got better.
            </p>
            <p className="text-gray-600 leading-relaxed mt-3">
              As a coach, your reputation is tied to the quality of training you point your students toward. Ascend
              is the place where you can be confident that students come back transformed: better speakers, sharper
              thinkers, and better competitors.
            </p>
            <p className="text-gray-600 leading-relaxed mt-3">
              Beyond camp, Ascend offers two school-year coaching programs: <strong>Ascend Academy</strong> (free year-round
              group coaching) and <strong>Sandel Academy</strong> (private one-on-one coaching with the best coaches in the
              country). Ascend Academy runs September through June, so student growth continues long after camp ends.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Location', value: 'University of the Pacific, Stockton, CA' },
                { label: 'Dates', value: 'July 11–25, 2027 (1-week options July 11–18)' },
                { label: 'Nearest Airport', value: 'Sacramento International (SMF), with a shuttle service to campus' },
                { label: 'Target Grade', value: 'Entering 6th–12th grade in fall 2027' },
                { label: 'Post-Camp', value: 'Free Ascend Academy group coaching September–June, every year until high school graduation' },
                { label: 'Financial Aid', value: 'A ton of aid for students who need it. Ascend will do whatever it can to get a student to camp' },
              ].map((item) => (
                <div key={item.label} className="bg-white border border-black/[0.07] rounded-md p-4">
                  <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide">{item.label}</p>
                  <p className="text-sm text-gray-700 mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Every camp counts */}
          <Section id="programs" title="Every Camp Counts">
            <p className="text-gray-600 mb-5">
              Your code works on every Ascend summer camp, and you get credit for each one. If a student can't make
              California, Florida brings the same program to the East Coast.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { name: 'Ascend California', tag: 'Flagship', when: 'July 11–25, 2027', where: 'University of the Pacific, Stockton CA', note: 'The largest Congressional Debate camp in the country, with the most Congress coaches of any camp. 1- and 2-week residential, plus a Novice track.' },
                { name: 'Ascend Florida', tag: 'East Coast', when: 'June 25 – July 9, 2027', where: 'Lynn University, South Florida', note: 'The same curriculum and coaching, closer to home for East Coast families. Novice track too.' },
              ].map((c) => (
                <div key={c.name} className="card p-4 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-lg font-semibold text-ink">{c.name}</p>
                    <span className="badge bg-navy-50 text-navy ring-navy-100">{c.tag}</span>
                  </div>
                  <p className="text-sm font-semibold text-ink mt-2">{c.when}</p>
                  <p className="text-xs text-ink-muted">{c.where}</p>
                  <p className="text-sm text-gray-600 mt-3 leading-relaxed flex-1">{c.note}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">Dates from ascendspeech.org. Families register at ascendspeech.org/ascend-store with your code.</p>
          </Section>

          {/* What Makes Us Different */}
          <Section id="different" title="What Makes Ascend Different">
            <p className="text-gray-600 mb-5">When you're recruiting, you need to answer the question: <em>why Ascend?</em></p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'Unmatched Track Record', desc: 'Every TOC Congress champion this decade has been part of Team Ascend: Rohit Jhawar (2020), Andrew Sun (2021), Anish Beeram (2022), Tyler Luu (2023), Fadhil Lawal (2024), Swathi Bodduluri (2025) and Serena Guo (2026).' },
                { title: 'Top-Tier Coaches', desc: 'Champions and coaches of champions from across the country, with diverse perspectives for every level of student.' },
                { title: 'Daily Mock Rounds', desc: 'At least one (sometimes two) mock rounds daily in a tournament-like setting, with feedback tied directly to what\'s being taught.' },
                { title: 'Year-Round Learning', desc: 'Free Ascend Academy group coaching runs September through June, every year until high school graduation. Sandel Academy (by application) offers private coaching during the school year.' },
                { title: 'Individualized Coaching', desc: 'Coaches take a personalized approach to each student\'s growth, and the 1-on-1 package adds dedicated private sessions (limited to 10 students).' },
                { title: 'Regional Specialization', desc: 'Coaches from across the country ensure success on both the national circuit and in local leagues, wherever a student competes.' },
                { title: 'Safety First', desc: 'Constant supervision, nightly room checks, 24/7 access to a medical authority and background-checked staff.' },
                { title: 'Tailored Curriculum', desc: 'Curriculum is tailored to each student based on their lab placement, so every student works on what matters most for their development.' },
                { title: 'The Largest, Most Fun Camp', desc: 'Ascend is the largest Congressional Debate camp in the country, and camp is a blast outside of rounds too: flag football, basketball, slime making, karaoke, Just Dance, a water balloon fight, swim day and so much more.' },
                { title: 'Financial Aid for Anyone Who Needs It', desc: 'Ascend gives out a ton of financial aid to students who need it and will do whatever it can to get a student to camp. Families just need to reach out.' },
              ].map((item) => (
                <div key={item.title} className="card p-4 border-l-[3px] border-l-crimson">
                  <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                  <p className="text-gray-500 text-sm mt-1 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Recruiting Strategy */}
          <Section id="strategy" title="Your Three-Track Recruiting Strategy">
            <p className="text-gray-600 mb-6">Recruiting works best when you start with your warmest relationships and expand outward. Think of it as three concentric circles.</p>
            <div className="space-y-5">

              <TrackCard
                number="1"
                title="Your School Team"
                subtitle="Warmest leads, highest conversion rate"
                color="bg-white border-black/[0.07] shadow-card"
                numberColor="bg-crimson"
                why={[
                  'Younger and newer teammates see you as a mentor, so your recommendation carries more weight than any advertisement.',
                  'Peers respect your judgment and experience on the circuit. A nudge from you lands differently than a flyer.',
                  'You can speak openly about what Ascend is like and why you\'re going back, and that authenticity converts.',
                ]}
                how={[
                  'Have individual conversations. A personal invitation means far more than a group message.',
                  'For younger or newer debaters, frame it as mentorship: you want to see them grow, and this is the best place for that.',
                  'Emphasize what they learn at camp carries into the entire fall season, and free Ascend Academy keeps momentum going all year. And it\'s a ton of fun.',
                  `Remind them to use your referral code (${code}) at registration. They'll get $50 off.`,
                  'If cost comes up, tell them Ascend gives out a ton of financial aid and will do whatever it can to get them to camp. Have the family reach out to us.',
                ]}
              />

              <TrackCard
                number="2"
                title="National Circuit Network"
                subtitle="Warm leads: reach debaters you already know"
                color="bg-white border-black/[0.07] shadow-card"
                numberColor="bg-navy"
                why={[
                  'Students trust recommendations from other debaters more than any advertisement or sales pitch.',
                  'You\'ve competed against these people, and they know you\'re the real deal.',
                  'Word-of-mouth on the circuit is fast. One conversation can ripple into multiple sign-ups.',
                ]}
                how={[
                  'Text or DM debaters you know personally. Keep it casual, not scripted.',
                  'Focus on students who are clearly serious: they compete as much as they can, they care about breaking, they have goals.',
                  'Share what you actually think of Ascend and what you\'re excited about. Authenticity is your biggest asset.',
                  `Always share your referral code (${code}). It gets them $50 off and makes sure you get credit.`,
                  'Follow up once if you don\'t hear back. A quick "hey, did you get a chance to look?" goes a long way.',
                ]}
              />

              <TrackCard
                number="3"
                title="Community Events & Workshops"
                subtitle="Cold leads: build pipeline and trust"
                color="bg-white border-black/[0.07] shadow-card"
                numberColor="bg-ink"
                why={[
                  'Introduces students to what\'s possible before they have any reason to say no.',
                  'Builds trust before you ever mention camp. Serve first, recruit second.',
                  'Reaches students who would never find Ascend on their own.',
                ]}
                how={[
                  'Run a free workshop on Congressional Debate at your school or a nearby school with a smaller debate program.',
                  'Keep sessions practical and immediately useful. Students should leave with something they can apply at their next tournament.',
                  'At the end, mention that you\'ll be on staff at Ascend California this summer, the natural next step for anyone who wants to keep improving.',
                ]}
                workshopIdeas={[
                  'How to Write Debate Cases: structure, legislation, and authorship speeches',
                  'Structuring an Argument with the Block Format: the foundation of competitive Congress',
                  'Refutation and Weighing: how to engage opponents and win the flow',
                  'How to Speak Passionately: delivery, presence, and connecting with the room',
                ]}
              />
            </div>
          </Section>

          {/* Talking Points */}
          <Section id="scripts" title="Talking Points">
            <p className="text-gray-600 mb-5">No scripts needed. Say it your way; these are the points to hit.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <PointsCard
                label="To a student"
                points={[
                  'Ask how their season is going first, then tell them you\'d love to have them at camp.',
                  'Ascend is the largest Congressional Debate camp in the country, and every TOC Congress champion this decade has been part of Team Ascend.',
                  'Camp is a ton of fun outside of rounds: flag football, karaoke, a water balloon fight, swim day and more.',
                  'The growth doesn\'t stop in July: free Ascend Academy coaching runs all school year.',
                  `Share your code (${code}) for $50 off.`,
                ]}
              />
              <PointsCard
                label="To a parent"
                points={[
                  'Start with what you\'ve seen from their student and why camp would help them grow.',
                  'Every student is placed in a lab at their level and works with every coach.',
                  'Students are supervised around the clock, with nightly room checks and background-checked staff.',
                  'The price covers housing, food and everything else at camp. Travel is the only extra.',
                  'If anything is holding them back, cost included, have them reach out: Ascend gives out a ton of financial aid and is happy to talk.',
                  `Offer a quick call with the Ascend team: ${CALENDLY}`,
                ]}
              />
              <PointsCard
                label="Following up"
                points={[
                  'Keep it short: "Hope you\'re doing well! I just wanted to check in about camp."',
                  'Spots fill up quickly, so registering early is the move.',
                  'Give them an easy out: "Totally fine if this isn\'t a priority right now."',
                  'One or two follow-ups is plenty.',
                ]}
              />
              <PointsCard
                label="Handing off to Ascend"
                points={[
                  '"I\'d love to connect you with the Ascend team. When would be a good time to chat?"',
                  `Share the call link: ${CALENDLY}`,
                  `Remind them to use your code (${code}) when they register.`,
                  'Then log the prospect as Connected with Ascend Admin on your dashboard.',
                ]}
              />
            </div>
          </Section>

          {/* Handling objections */}
          <Section id="objections" title="Handling Objections">
            <p className="text-gray-600 mb-5">Most "no"s are really "not yet" or "I have a question." Here's what to say to the ones you'll hear most.</p>
            <div className="space-y-3">
              {OBJECTIONS.map((o) => (
                <div key={o.heard} className="card p-4">
                  <p className="font-semibold text-ink text-sm">"{o.heard}"</p>
                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">{o.say}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Core Messages */}
          <Section id="messages" title="Core Messages to Drive Home">
            <p className="text-gray-600 mb-5">Whatever track you're using, these are the messages that move students from curious to enrolled. Know them cold.</p>
            <div className="space-y-3">
              {[
                'Ascend is the largest Congressional Debate camp in the country, with the strongest track record on the national circuit, the most success at the TOC, and the most fun.',
                'Every student gets a tailored curriculum built around their specific needs. Ascend meets students where they are and builds a plan to take them further.',
                'Every TOC Congress champion this decade, 2020 through 2026, has been part of Team Ascend. Name them: it lands harder than any adjective.',
                'Growth doesn\'t stop at camp. Free Ascend Academy group coaching runs September through June, every year until graduation.',
                'Ascend has the best coaching staff in the country and there isn\'t a close second.',
                `Share your referral code (${code}). Students get $50 off and you get full credit for the referral.`,
                'Ascend gives out a ton of financial aid to students who need it and will do whatever it can to get them to camp. Families just need to reach out.',
              ].map((msg, i) => (
                <div key={i} className="flex items-start gap-3 bg-white border border-gray-200 rounded-md p-4">
                  <span className="w-6 h-6 rounded-full bg-crimson text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                  <p className="text-gray-700 text-sm leading-relaxed">{msg}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Pricing */}
          <Section id="pricing" title="Program Options & Pricing">
            <p className="text-gray-600 mb-3">Registration is open for Summer 2027. These are early registration prices; the bigger packages go up to full price later, so encourage students to register early.</p>
            <p className="text-sm text-gray-800 bg-gray-50 border-l-4 border-crimson px-4 py-3 mb-5"><strong>Every price includes everything:</strong> housing, all meals, coaching and camp activities. Travel to and from camp is the only thing not included.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-4 py-3 font-semibold text-gray-700 rounded-tl-xl">Package</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Price</th>
                    <th className="px-4 py-3 font-semibold text-gray-700 rounded-tr-xl">Dates</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {[
                    { name: '2 Week – Residential', price: '$3,249.99', full: '$3,749.99', dates: 'July 11–25, 2027', highlight: true },
                    { name: '2 Week – Residential with 1-on-1 Package (Limited to 10 students)', price: '$4,249.99', full: '$4,749.99', dates: 'July 11–25, 2027' },
                    { name: '2 Week – Residential for Summer \'27 & \'28 (~$3,250 per summer)', price: '$6,499.99', dates: 'July 11–25, 2027 + Summer 2028' },
                    { name: '1 Week – Residential', price: '$2,599.99', dates: 'July 11–18, 2027' },
                  ].map((row) => (
                    <tr key={row.name} className={row.highlight ? 'bg-crimson-50' : 'bg-white'}>
                      <td className="px-4 py-3 text-gray-800 font-medium">
                        {row.name}
                        {row.highlight && <span className="ml-2 text-xs bg-crimson text-white px-2 py-0.5 rounded-full">Most Popular</span>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-bold text-crimson">{row.price}</span>
                        {row.full && <span className="block text-xs text-gray-400"><span className="line-through">{row.full}</span> full price</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{row.dates}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400 mt-3">Prices from the Ascend store, ascendspeech.org/ascend-store. If cost comes up, don't pitch a cheaper option: send the family to us about financial aid at info@ascendspeech.org. We're happy to talk.</p>
          </Section>

          {/* Financial Aid */}
          <Section id="financial" title="Financial Aid">
            <p className="text-gray-600 leading-relaxed">
              Ascend gives out a ton of financial aid to students who need it, and will do whatever it can to get a student to camp.
              Over the years, Ascend has provided over <strong>$125,000 in financial aid</strong>. Cost should never be the reason a student doesn't come.
            </p>
            <div className="mt-5 bg-navy-50 border border-navy-100 rounded-md p-4">
              <p className="text-sm font-semibold text-navy mb-1">What to say when cost comes up:</p>
              <p className="text-sm text-ink-soft italic leading-relaxed">
                "If cost is a concern at all, please reach out to us. Ascend gives out a ton of financial aid and will do whatever we can to get [student] to camp. We're happy to talk."
              </p>
            </div>
            <div className="mt-5 space-y-2">
              {[
                'Raise it when a student or family signals that cost is a concern.',
                'Be upfront: Ascend gives out a lot of aid, and a family should never rule camp out over cost before talking to us.',
                'Direct families to contact Ascend leadership directly. Do not quote specific dollar amounts or aid levels yourself.',
                
                'Financial aid is a private matter, so please ask students receiving aid not to disclose this to others.',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="text-crimson mt-0.5">•</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* Safety */}
          <Section id="safety" title="Student Safety">
            <p className="text-gray-600 leading-relaxed mb-5">
              Student safety is non-negotiable at Ascend, and it's one of the most common topics parents raise.
              Being ready to speak to this confidently will go a long way in your recruiting conversations.
            </p>
            <div className="space-y-2">
              {[
                'Students are constantly supervised throughout the program, day and night.',
                'Nightly room checks are conducted by staff members.',
                'A medical authority is available 24/7, alongside the university\'s 24/7 public safety department.',
                'Ascend maintains and enforces a clear Code of Conduct to ensure a respectful, inclusive environment.',
                'All staff are background checked per California State Law.',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg px-4 py-3">
                  <Icon name="check" className="w-4 h-4 text-crimson mt-0.5 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-4">
              If a parent raises safety questions, share the above and direct them to{' '}
              <a href="mailto:aditya.chordiya@ascendspeech.org" className="text-crimson hover:underline">aditya.chordiya@ascendspeech.org</a>
              {' '}or 510-361-9408.
            </p>
          </Section>

          {/* Logistics */}
          <Section id="logistics" title="Logistics & Policies">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Who can attend', value: 'Students entering 6th–12th grade in fall 2027.' },
                { label: 'Getting there (California)', value: 'Fly into Sacramento (SMF) and arrive July 11 between 9am and 3pm. Ascend offers a shuttle service from the airport.' },
                { label: 'Going home', value: '1-week campers leave July 18. 2-week campers leave July 25, with the shuttle service for flights after 10am.' },
                { label: 'Refunds and deferrals', value: 'No refunds, but a family can defer to the next summer by May 31 if a conflict comes up.' },
                { label: 'Families with questions', value: 'Email info@ascendspeech.org or book a call with the Ascend team.' },
                { label: 'How you get credit', value: 'The family enters your code at checkout. No code, no credit, so always share it. Your dashboard shows each enrollment and what you\'re owed.' },
              ].map((item) => (
                <div key={item.label} className="bg-white border border-black/[0.07] rounded-md p-4">
                  <p className="eyebrow">{item.label}</p>
                  <p className="text-sm text-gray-700 mt-1 leading-relaxed">{item.value}</p>
                </div>
              ))}
            </div>
            <a href={CALENDLY} target="_blank" rel="noreferrer" className="btn-outline text-sm px-4 py-2 mt-4">Ascend's call-booking page (share with families)</a>
          </Section>

          {/* FAQ */}
          <Section id="faq" title="Frequently Asked Questions">
            <p className="text-gray-600 mb-5">These are the questions prospective students and families most often ask. Know these answers, or direct them to Ascend leadership if you're unsure.</p>
            <div className="space-y-3">
              {[
                {
                  q: 'How does Ascend approach teaching students at different levels?',
                  a: 'Ascend places students into labs by level, from first speech to national circuit. Before camp, each student submits a recording of themselves giving a Congress speech and an evaluation form. A panel of coaches reviews these to assess each student\'s strengths, weaknesses, and needs, then assigns them to a lab tailored to their skill level. During the first two days, coaches may also recommend a lab adjustment if a better fit is identified. Every student is guaranteed an opportunity to work with every Ascend coach regardless of lab placement.',
                },
                {
                  q: 'I\'m new to Congressional Debate. Is Ascend the right program for me?',
                  a: 'Absolutely. Ascend has labs tailored to every level of experience, from students who have never given a Congress speech to those competing regularly on the national circuit. The camp experience is designed to meet students exactly where they are. Your lab placement is based on your current skill level, not a minimum bar you have to clear. Many of Ascend\'s most improved students came in with little to no experience.',
                },
                {
                  q: 'Should my student do Ascend California or Ascend Florida?',
                  a: 'Ascend California is the flagship summer experience and has the most Congressional Debate coaches of any camp in the country. Ascend Florida (June 25 to July 9, 2027, Lynn University) brings the same program and coaching to the East Coast. Either way, students get daily mock rounds, one-on-one time with coaches, and a camp that\'s a ton of fun outside of rounds.',
                },
              ].map((item) => (
                <FAQItem key={item.q} question={item.q} answer={item.a} />
              ))}
            </div>
          </Section>

          {/* Contact */}
          <div className="bg-ink rounded-lg p-6 text-white border-t-[3px] border-crimson">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Questions? Contact Ascend Leadership</p>
            <p className="font-semibold text-lg">Aditya Chordiya</p>
            <p className="text-gray-400 text-sm">Chief Operating Officer, Ascend Speech & Debate</p>
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <a
                href="mailto:aditya.chordiya@ascendspeech.org"
                onClick={(e) => { e.stopPropagation(); window.location.href = 'mailto:aditya.chordiya@ascendspeech.org'; }}
                className="flex items-center gap-2 text-sm text-white bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg transition cursor-pointer"
              >
                <Icon name="mail" className="w-4 h-4" /> aditya.chordiya@ascendspeech.org
              </a>
              <a
                href="tel:5103619408"
                onClick={(e) => { e.stopPropagation(); window.location.href = 'tel:5103619408'; }}
                className="flex items-center gap-2 text-sm text-white bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg transition cursor-pointer"
              >
                <Icon name="phone" className="w-4 h-4" /> 510-361-9408
              </a>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="font-display text-[22px] font-semibold text-ink tracking-tight mb-4 pb-3 border-b border-black/[0.08]">{title}</h2>
      {children}
    </section>
  );
}

function TrackCard({ number, title, subtitle, color, numberColor, why, how, workshopIdeas }) {
  return (
    <div className={`border rounded-lg p-5 ${color}`}>
      <div className="flex items-start gap-3 mb-4">
        <span className={`w-8 h-8 rounded-full text-white text-sm font-bold flex items-center justify-center shrink-0 ${numberColor}`}>
          {number}
        </span>
        <div>
          <p className="font-semibold text-gray-900">{title}</p>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Why it works</p>
          <ul className="space-y-1.5">
            {why.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="mt-1 shrink-0">•</span><span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">How to approach it</p>
          <ul className="space-y-1.5">
            {how.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="mt-1 shrink-0">→</span><span>{item}</span>
              </li>
            ))}
          </ul>
          {workshopIdeas && (
            <div className="mt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Workshop Ideas</p>
              <ul className="space-y-1.5">
                {workshopIdeas.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="mt-1 shrink-0">•</span><span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PointsCard({ label, points }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-5 border-l-[3px] border-l-crimson">
      <p className="eyebrow mb-3">{label}</p>
      <ul className="space-y-2">
        {points.map((p, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-700 leading-relaxed">
            <span className="text-crimson mt-0.5 shrink-0">•</span><span>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left px-5 py-4 flex items-start justify-between gap-3 hover:bg-gray-50 transition"
      >
        <span className="font-medium text-gray-900 text-sm">{question}</span>
        <span className={`text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
          {answer}
        </div>
      )}
    </div>
  );
}
