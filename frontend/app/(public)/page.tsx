import { ArrowRight, MapPinned } from "lucide-react";
import { primaryLink, secondaryLink } from "@/features/hostels/components";
import { browsePath, cityCentres } from "@/features/hostels/directory";
import { CityPanel, HomeLink } from "./home-motion";
import styles from "./home-motion.module.css";

export const metadata = { title: "Student hostels in Pakistan" };

export default function Home() {
  return (
    <div className="container-x py-12 sm:py-20">
      <section className="grid gap-10 border-b pb-12 lg:grid-cols-[1.45fr_1fr] lg:items-center">
        <div>
          <h1 className={`${styles.headline} max-w-3xl font-display text-6xl leading-[1.02] sm:text-8xl`}>Find a hostel in Pakistan.</h1>
          <p className={`${styles.description} mt-6 max-w-lg text-lg text-muted-foreground`}>Browse boys and girls hostels by city. Check the address and contact the hostel directly about rooms.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <HomeLink href="/properties" className={`${styles.action} ${primaryLink}`}>Browse hostels <ArrowRight size={16}/></HomeLink>
            <HomeLink href="/map" className={`${styles.action} ${secondaryLink}`}><MapPinned size={17}/> Hostel map</HomeLink>
          </div>
        </div>
        <CityPanel>
          <h2 className="mb-4 font-display text-3xl motion-safe:translate-z-3">Browse by city</h2>
          {Object.keys(cityCentres).map(city => (
            <HomeLink key={city} href={browsePath("/properties", city)}
              className={`${styles.cityLink} flex items-center justify-between border-t border-current/30 py-4 hover:underline focus-visible:outline-current`}>
              <span>{city}</span><ArrowRight size={18}/>
            </HomeLink>
          ))}
        </CityPanel>
      </section>
      <nav aria-label="Hostel types" className="mt-8 grid gap-4 sm:grid-cols-2">
        {[["boys-hostel","Boys hostels"],["girls-hostel","Girls hostels"]].map(([type,label]) => (
          <HomeLink key={type} href={browsePath("/properties","",type)}
            className={`${styles.action} flex items-center justify-between rounded-lg border p-5 font-display text-3xl hover:bg-muted`}>
            {label}<ArrowRight size={18}/>
          </HomeLink>
        ))}
      </nav>
    </div>
  );
}
