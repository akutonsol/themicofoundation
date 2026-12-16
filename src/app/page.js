import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Hero from '@/components/home/Hero'
import TrustedBy from '@/components/home/TrustedBy'
import FoundationStory from '@/components/home/FoundationStory'
import CoreValues from '@/components/home/CoreValues'
import Projects, { ProjectsIntro } from '@/components/home/Projects'
    import Messages from "@/components/messages/Messages";
import PeopleImpact from '@/components/home/PeopleImpact'
import NewsEvents from '@/components/home/NewsEvents'
import WaysToDonate from '@/components/home/WaysToDonate'
import Publications from '@/components/home/Publications'
import Newsletter from '@/components/home/Newsletter'
import FAQ from '@/components/home/FAQ'
import DonationForm from "@/components/shared/DonationForm";
import FeaturedMessage from "@/components/home/FeaturedMessage";

export const metadata = { alternates: { canonical: '/' } }

export default function Home() {
  return (
    <main>
      <Navbar />
      <div className="home-stack">
        <Hero />
        <TrustedBy />
        <FeaturedMessage />
        <div className="tight-top"><FoundationStory /></div>
        <CoreValues />
        <ProjectsIntro />
        <div className="tight-top"><Projects /></div>
        {/*   <Messages />  */}
        <WaysToDonate />
        {/*    <DonationForm showTitle={false} compact={true} /> */}
        {/*   <DonationForm />  */}
        <div className="tight-top"><PeopleImpact /></div>
        <NewsEvents />
        {/*    <Publications />  */}
        <Newsletter />
        <FAQ />
      </div>
      <Footer />
    </main>
  )
}


