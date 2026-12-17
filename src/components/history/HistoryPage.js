"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen } from "lucide-react";
import { client, urlFor, queries } from "@/sanity/lib/sanity";

const inter = { fontFamily: "'Manrope', sans-serif" };

const staticConversation = [
  {
    title: "1950s and 60s — Principal Glenville H. Owen",
    side: "left",
    imageUrl: null,
    paragraphs: [
      "This era marked one of the most transformative periods in the history of The Mico University College (then known as Mico Teachers' College). During these two decades, the College evolved from a long-standing male teacher-training institution into a modern, co-educational college that played a central role in Jamaica's educational expansion before and after independence in 1962.",
      "Overall, the 1950s were characterized by modernization, co-education, and curriculum reform, while the 1960s were defined by rapid expansion, alignment with Jamaica's independence, and the broadening of teacher education into the secondary sector. A massive building programme was undertaken in preparation for the changing role in teacher training, and in particular to meet the needs of the expanding school system of the 1960s. These changes established the foundation for Mico's later evolution into one of the Caribbean's foremost institutions for teacher education.",
    ],
  },
  {
    title: "The 1970s",
    side: "right",
    paragraphs: [
      "Marked one of the most transformative decades in the history of The Mico University College. Under the leadership of Dr. Errol Miller, who assumed the principalship in 1972, the institution expanded its national footprint to support Jamaica's sweeping educational reforms.",
      "Key developments from this era include:",
      "Secondary Education Expansion: Moving beyond its historical focus on primary and junior secondary training, Mico restructured its curriculum to prepare teachers across the full secondary spectrum with dual subject specializations. By the decade's end, Mico had become Jamaica's primary and largest producer of secondary school educators.",
      "Special Education & Mico CARE: When the Jamaican government integrated special education into the public funding framework in 1974, it selected Mico as the designated national training institution for the field. In the late 1970s, Dr. Miller partnered with the Dutch government to establish the Child Assessment and Research in Education (CARE) Center—also known as the Diagnostic and Therapeutic Center.",
      "Infrastructure Growth: To support its growing student body, the campus expanded significantly. Projects included a 300-bed female residence hall on Arnold Road (later named Errol Miller Hall), a new auditorium, a modern cafeteria (now the Bonham Carter Building), dedicated facilities for the Mico CARE Center, and initial architectural planning for a new library.",
    ],
  },
  {
    title: "1980s & 1990s",
    side: "left",
    paragraphs: [
      "1981–1995 was the era of Renford A. Shirley. He led a period of major physical expansion, academic innovation, and community outreach. Building on the expansion initiated by his predecessor, Errol Lawrence Miller, Shirley shifted the institution from primarily expanding enrollment to strengthening its academic, physical, and professional capacity. His administration laid much of the foundation for Mico's eventual transition to university college status in 2006.",
      "R. A. Shirley's tenure saw the development of The Mico Foundation. Although it was conceptualized in 1979 under the then-principal Errol Lawrence Miller, it was consolidated during R. A. Shirley's tenure to help manage institutional assets, land, and endowment funds independently.",
      "Shirley expanded the special education programme through a partnership with the University of the West Indies (UWI) to introduce a joint Bachelor of Education degree in Special Education. This made Mico a major regional hub for special education teacher training.",
      "He built on the Child Assessment Research and Education (CARE) by continuing to engage the financial and technical support from the Government of the Netherlands to allow the CARE Center to become a premier facility for diagnosing and supporting children with learning challenges and special needs in the English-speaking Caribbean. He spearheaded the construction of the New Library building, which now bears his name, to support tertiary-level research and expanded academic offerings.",
      "The Indian, African, and Caribbean (INAFCA) Museum was integrated into the library facility to preserve cultural heritage and integrate historical artifacts into the educational curriculum.",
      "His collaboration with the Kiwanis Club of North St. Andrew resulted in the building of a facility that housed The Mico Youth Counselling & Development Center to help provide counselling for emotional, behavioural, and substance abuse issues in the surrounding community, while serving as a practical training lab for students of guidance and counselling.",
      "By expanding degree programmes, enlarging physical capacity, and deepening research facilities, Shirley's administration laid essential groundwork for Mico's eventual elevation to full University College status in 2006.",
    ],
  },
  {
    title: "1996 - 2014",
    side: "right",
    paragraphs: [
      "Professor Claude Montgomery Packer assumed leadership of The Mico Teachers' College in 1996. He was considered to be a visionary leader whose work has created a lasting legacy from which generations will benefit. His successful transition of The Mico Teachers' College to The Mico University College in 2006 could be considered his defining achievement. As Principal and later President of The Mico University College, The Mico experienced significant institutional transformation, academic expansion, and modernization.",
      "Under his leadership, The Mico became a degree-granting tertiary institution. This milestone modernized the College's governance structure, replacing the traditional teacher-training model with a university system of faculties, academic boards, strengthened institutional management, expanding research capabilities, and a capacity for research, scholarship, and academic innovation. Beginning in 2004 and continuing through 2008, Packer spearheaded the introduction and expansion of undergraduate and graduate degree programmes.",
      "Leveraging his background as a mathematician, Packer placed a strong emphasis on expanding and elevating Mathematics, Science, and Technology education across teacher training curricula, which pioneered STEM Education at The Mico.",
      "Although the concept of The Mico Museum had its birth under R. A. Shirley, it was Packer who, through partnership with the Institute of Jamaica, oversaw the opening of the Mico Museum on the main campus in 2004. It was created to preserve historical artifacts related to the development of education in Jamaica from pre-emancipation to the modern era.",
      "Packer worked with the Ministry of Education to develop national educational standards to align Mico's offerings with national requirements mandating degree-level qualifications for all teachers. Among his other achievements were partnerships with the Jamaican Police Academy to offer specialized training programmes to equip police instructors with structured teaching skills and the development of the Institute of Technology and Education Research (ITER) to serve as the research and outreach arm of The Mico.",
      "Packer's vision was for The Mico to be an institution recognized not only for teaching but also for educational scholarship. In this regard, he partnered with academic institutions mainly in North America to improve the qualifications of the academic staff and joint programmes for both staff and students.",
    ],
  },
];

const staticStory = [
  "With roots reaching back to 1836, The Mico stands as one of the most significant educational institutions in Jamaica and the wider Caribbean. Its story is one of resilience, service, leadership, and educational transformation.",
  "The Mico Foundation was established to support the long-term protection and development of assets connected to The Mico University College. Its purpose is not only administrative — it is deeply connected to legacy, responsibility, and future-building.",
  "Through property stewardship, partnerships, fundraising, restoration, and project support, the Foundation helps ensure that the mission of The Mico continues with strength and stability.",
  "Today, The Mico Foundation continues to serve as a bridge between history and possibility: preserving what came before while helping create what comes next.",
];

const staticContent = {
  heroLabel: "The Mico Foundation History",
  heroHeading: "A Legacy Built\nTo Protect The Future.",
  heroSubtext: "From historic stewardship to future impact.",
  heroNarrative: "Since its inception in 1836, The Mico has undergone remarkable transformations, cementing its position as the premier educational institution in the Caribbean. While the decades that followed were marked by significant growth, this excerpt focuses on two pivotal eras in The Mico Foundation's history: the transformative years leading up to its founding and the critical decades during which it established itself as a cornerstone of the University College.",
  heroImageUrl: "https://themico.edu.jm/wp-content/uploads/2024/05/DSC8377-Pano.jpg",
  storyHeading: "The Story Behind The Foundation",
  storyParagraphs: staticStory,
  conversation: staticConversation,
  ctaHeading: "Help continue the legacy.",
  ctaButtonText: "Explore Projects",
  ctaButtonLink: "/projects",
};

function BackgroundTexture() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.08]">
      <div className="grid h-full w-full grid-cols-10 grid-rows-10">
        {Array.from({ length: 100 }).map((_, i) => (<div key={i} className="border border-[#24180A]" />))}
      </div>
    </div>
  );
}

function ChatBubble({ message }) {
  const isLeft = message.side === "left";
  const paras = message.paragraphs || (message.text ? [message.text] : []);
  const bubble = (
    <div className={`relative w-full max-w-[760px] rounded-[26px] border p-7 shadow-[var(--shadow-2)] sm:p-9 ${isLeft ? "rounded-tl-[6px] border-[#24180A]/15 bg-white text-[#24180A]" : "rounded-tr-[6px] border-[#24180A]/20 bg-[#F3AF19] text-[#24180A]"}`}>
      <h3 className="m-0 mb-4 text-[20px] font-bold tracking-[-0.03em] sm:text-[24px]" style={inter}>{message.title || message.name}</h3>
      <div className="space-y-3">
        {paras.map((p, i) => (
          <p key={i} className="m-0 text-justify text-[14px] font-normal leading-[1.6] text-[#24180A]/85 sm:text-[15px]" style={inter}>{p}</p>
        ))}
      </div>
    </div>
  );
  const photo = message.imageUrl && (
    <div className="w-full flex-shrink-0 overflow-hidden rounded-[26px] border border-[#24180A]/15 shadow-[var(--shadow-2)] sm:w-[340px] lg:w-[400px]">
      <img src={message.imageUrl} alt={message.title || ""} className="h-[320px] w-full object-cover sm:h-full" />
    </div>
  );
  return (
    <motion.div
      initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`flex w-full flex-col gap-6 sm:flex-row sm:items-stretch ${isLeft ? "" : "sm:justify-end"}`}>
      {isLeft ? (<>{bubble}{photo}</>) : (<>{photo}{bubble}</>)}
    </motion.div>
  );
}

function ConversationSequence({ conversation }) {
  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-12">
      {conversation.map((message, i) => (
        <ChatBubble key={i} message={message} />
      ))}
    </div>
  );
}

export default function HistoryPage() {
  const [content, setContent] = useState(staticContent);

  useEffect(() => {
    async function fetchContent() {
      try {
        const data = await client.fetch(queries.historyPage);
        if (data) {
          setContent({
            heroLabel: data.heroLabel || staticContent.heroLabel,
            heroHeading: data.heroHeading || staticContent.heroHeading,
            heroSubtext: data.heroSubtext || staticContent.heroSubtext,
            heroNarrative: data.heroNarrative || staticContent.heroNarrative,
            heroImageUrl: data.heroImage ? urlFor(data.heroImage).width(1800).url() : staticContent.heroImageUrl,
            storyHeading: data.storyHeading || staticContent.storyHeading,
            storyParagraphs: data.storyParagraphs?.length > 0 ? data.storyParagraphs : staticContent.storyParagraphs,
            conversation: data.conversation?.length > 0
              ? data.conversation.map(c => ({ ...c, imageUrl: c.image ? urlFor(c.image).width(700).url() : null }))
              : staticContent.conversation,
            ctaHeading: data.ctaHeading || staticContent.ctaHeading,
            ctaButtonText: data.ctaButtonText || staticContent.ctaButtonText,
            ctaButtonLink: data.ctaButtonLink || staticContent.ctaButtonLink,
          });
        }
      } catch (error) {
        console.error('Error fetching history page:', error);
      }
    }
    fetchContent();
  }, []);

  const headingLines = content.heroHeading.split('\n');

  return (
    <main className="overflow-hidden bg-[#F6F0E5] text-[#24180A]">

      {/* ── HERO ── */}
      <section className="relative px-6 pb-16 pt-20 sm:px-10 lg:px-20">
        <BackgroundTexture />
        <div className="relative mx-auto max-w-[1500px]">
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}
            className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#24180A]/20 bg-white/40 px-5 py-3 text-[15px] font-semibold uppercase tracking-[0.18em]" style={inter}>
            <BookOpen className="h-4 w-4" />
            {content.heroLabel}
          </motion.p>

          <motion.h1 initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.05 }}
            className="w-fit max-w-full bg-[#EEE6D9] px-3 py-1 text-[34px] font-normal leading-[1.05] tracking-[-0.03em] text-[#24180A] sm:text-[44px] lg:text-[56px]" style={inter}>
            {headingLines.map((line, i) => (
              <span key={i}>{line}{i < headingLines.length - 1 && <br />}</span>
            ))}
          </motion.h1>

          <motion.div initial={{ opacity: 0, y: 36 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.18 }}
            className="relative mt-16 h-[460px] overflow-hidden rounded-[34px] border border-[#24180A]/20">
            <img src={content.heroImageUrl} alt="Historic building" className="h-full w-full object-cover sepia" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#24180A]/80 via-[#24180A]/15 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8">
              <p className="max-w-[850px] text-[26px] sm:text-[36px] lg:text-[46px] font-semibold leading-[1] tracking-[-0.06em] text-white" style={inter}>{content.heroSubtext}</p>
            </div>
          </motion.div>

          {content.heroNarrative && (
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.28 }}
              className="mt-8 w-full text-left sm:text-justify text-[20px] font-bold leading-[1.6] text-[#24180A]" style={inter}>
              {content.heroNarrative}
            </motion.p>
          )}
        </div>
      </section>

      {/* ── CONVERSATION ── */}
      <section className="relative px-6 py-24 sm:px-10 lg:px-20">
        <ConversationSequence conversation={content.conversation} />
      </section>

      {/* ── STORY ── */}
      <motion.section initial={{ opacity: 0, y: 120 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.2 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden px-6 py-28 sm:px-10 lg:px-20">
        <div className="relative mx-auto grid max-w-[1500px] gap-16 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="relative">
            {/* Watermark crest, scoped to the left column — mix-blend-mode:multiply
                drops the logo's white card background into the section's cream background. */}
            <img src="/images/home/the_mico_foundation.png" alt="" aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 hidden w-[420px] -translate-x-1/2 opacity-[0.08] mix-blend-multiply sm:block" />
            <div className="sticky top-28">
              <h2 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[36px] lg:text-[44px]" style={inter}>{content.storyHeading}</h2>
            </div>
          </div>
          <div className="space-y-10 border-l border-[#24180A]/20 pl-8">
            {content.storyParagraphs.map((p, i) => (
              <motion.p key={i} initial={{ opacity: 0, y: 42 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.3 }} transition={{ duration: 0.55, delay: i * 0.08 }}
                className="text-left sm:text-justify text-[18px] sm:text-[22px] lg:text-[26px] leading-[1.65] tracking-[-0.03em] text-[#3F352A]" style={inter}>{p}</motion.p>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── CTA ── */}
      <section className="px-6 py-24 sm:px-10 lg:px-20">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-10 rounded-[36px] bg-[#F3AF19] p-10 sm:p-14 lg:flex-row lg:items-center">
          <h2 className="max-w-[850px] text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#24180A] sm:text-[36px] lg:text-[44px]" style={inter}>{content.ctaHeading}</h2>
          <a href={content.ctaButtonLink} className="inline-flex items-center gap-3 rounded-[18px] bg-[#0B1B36] px-8 py-5 text-[17px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#163061]" style={inter}>
            {content.ctaButtonText}
            <ArrowRight className="h-5 w-5" />
          </a>
        </div>
      </section>
    </main>
  );
}